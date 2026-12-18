import React, { useEffect, useState } from 'react'
import {
  CloudSnow,
  Sun,
  Cloud,
  CloudRain,
  RefreshCw,
  Volume2,
  Plus,
  Trash2,
  Copy,
  Store,
  Pill,
  Landmark,
  TrainFront,
  Maximize2,
  X,
  Sparkles,
  ExternalLink,
  Check,
  Download,
} from 'lucide-react'
import { places, allPlaces, placeName, placeArea, nearbyPlaces } from './places'
import { hotels, hotelForDay } from './TripTools'
import { buildGeminiPrompt } from './sync'

const WEATHER_CITIES = [
  { key: 'tokyo', days: [0, 1, 2], name: 'Tokyo|東京', lat: 35.6895, lng: 139.6917 },
  { key: 'hakuba', days: [3, 4, 5, 6], name: 'Tsugaike / Hakuba|栂池・白馬', lat: 36.7485, lng: 137.8713 },
  { key: 'matsumoto', days: [7, 8], name: 'Matsumoto|松本', lat: 36.2386, lng: 137.969 },
]

export function weatherCityForDay(d) {
  return WEATHER_CITIES.find((c) => c.days.includes(d)) || WEATHER_CITIES[0]
}

export function weatherMeta(code) {
  if (code == null) return { Icon: Cloud, label: 'Weather|天氣', tone: 'cloud' }
  if (code === 0) return { Icon: Sun, label: 'Clear|晴朗', tone: 'sun' }
  if (code <= 3) return { Icon: Cloud, label: 'Cloudy|多雲', tone: 'cloud' }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { Icon: CloudSnow, label: 'Snow|落雪', tone: 'snow' }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95)
    return { Icon: CloudRain, label: 'Rain|有雨', tone: 'rain' }
  return { Icon: Cloud, label: 'Overcast|陰天', tone: 'cloud' }
}

const WEATHER_CACHE_KEY = 'winter26:weatherCache'

export function useTripWeather() {
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY)) || {}
    } catch {
      return {}
    }
  })
  const [loading, setLoading] = useState(false)

  async function refresh() {
    if (!navigator.onLine) return
    setLoading(true)
    try {
      const entries = await Promise.all(
        WEATHER_CITIES.map(async (city) => {
          const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}` +
            `&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum` +
            `&timezone=Asia%2FTokyo&forecast_days=10`
          const res = await fetch(url)
          if (!res.ok) throw new Error('weather fetch failed')
          const json = await res.json()
          return [
            city.key,
            {
              fetchedAt: Date.now(),
              current: json.current,
              daily: json.daily,
            },
          ]
        }),
      )
      const next = Object.fromEntries(entries)
      setData(next)
      try {
        localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(next))
      } catch {}
    } catch {
      // Keep cached weather silently when offline or unreachable
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const stale = !data.tokyo?.fetchedAt || Date.now() - data.tokyo.fetchedAt > 3600_000
    if (stale) refresh()
  }, [])

  return { weather: data, loading, refresh }
}

export function dayWeatherSummary(weather, d) {
  const city = weatherCityForDay(d)
  const entry = weather?.[city.key]
  if (!entry?.daily?.time) return null
  const iso = `2026-12-${String(19 + d).padStart(2, '0')}`
  const idx = entry.daily.time.indexOf(iso)
  if (idx >= 0) {
    return {
      city,
      code: entry.daily.weather_code?.[idx],
      min: Math.round(entry.daily.temperature_2m_min?.[idx]),
      max: Math.round(entry.daily.temperature_2m_max?.[idx]),
      pop: entry.daily.precipitation_probability_max?.[idx] ?? 0,
      snow: entry.daily.snowfall_sum?.[idx] ?? 0,
    }
  }
  if (entry.current) {
    return {
      city,
      code: entry.current.weather_code,
      min: Math.round(entry.daily.temperature_2m_min?.[0] ?? entry.current.temperature_2m),
      max: Math.round(entry.daily.temperature_2m_max?.[0] ?? entry.current.temperature_2m),
      pop: entry.daily.precipitation_probability_max?.[0] ?? 0,
      snow: entry.daily.snowfall_sum?.[0] ?? 0,
    }
  }
  return null
}

export function WeatherModal({ d, t, weather, loading, refresh }) {
  const [activeKey, setActiveKey] = useState(weatherCityForDay(d).key)
  const city = WEATHER_CITIES.find((c) => c.key === activeKey) || WEATHER_CITIES[0]
  const entry = weather?.[city.key]
  const daily = entry?.daily
  const rows = daily?.time
    ? daily.time
        .map((iso, i) => ({
          iso,
          code: daily.weather_code?.[i],
          min: Math.round(daily.temperature_2m_min?.[i]),
          max: Math.round(daily.temperature_2m_max?.[i]),
          pop: daily.precipitation_probability_max?.[i] ?? 0,
          snow: daily.snowfall_sum?.[i] ?? 0,
        }))
        .slice(0, 9)
    : []

  return (
    <div className="tool-card">
      <div className="row weather-head">
        <div className="chips hotel-tabs">
          {WEATHER_CITIES.map((c) => (
            <button
              key={c.key}
              type="button"
              className="btn"
              aria-pressed={activeKey === c.key}
              onClick={() => setActiveKey(c.key)}
            >
              {t(c.name)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={refresh}
          disabled={loading}
          aria-label={t('Refresh weather|更新天氣')}
          title={t('Refresh weather|更新天氣')}
        >
          <RefreshCw size={17} className={loading ? 'spin' : ''} />
        </button>
      </div>

      {entry?.current ? (
        <div className="weather-now">
          <div>
            <small>{t(`${city.name.split('|')[0]} · Now|${city.name.split('|')[1]} · 即時氣溫`)}</small>
            <strong>{Math.round(entry.current.temperature_2m)}°C</strong>
          </div>
          <span className={'w-badge ' + weatherMeta(entry.current.weather_code).tone}>
            {React.createElement(weatherMeta(entry.current.weather_code).Icon, { size: 18 })}
            {t(weatherMeta(entry.current.weather_code).label)}
          </span>
        </div>
      ) : (
        <p className="notice">
          {t(
            'Weather loads automatically when online and stays cached offline.|有上網時會自動更新天氣並離線快取。',
          )}
        </p>
      )}

      {rows.length > 0 && (
        <div className="weather-list">
          {rows.map((r) => {
            const { Icon, label, tone } = weatherMeta(r.code)
            const dayNum = Number(r.iso.slice(-2))
            const isTripDay = r.iso.startsWith('2026-12-') && dayNum >= 19 && dayNum <= 27
            return (
              <div key={r.iso} className={'weather-row' + (isTripDay ? ' trip-day' : '')}>
                <div className="w-date">
                  <strong>{r.iso.slice(5).replace('-', '/')}</strong>
                  {isTripDay && <small>Day {dayNum - 18}</small>}
                </div>
                <span className={'w-cond ' + tone}>
                  <Icon size={16} />
                  {t(label)}
                </span>
                <div className="w-stats">
                  {r.snow > 0.2 ? (
                    <em className="w-snow">❄ {r.snow.toFixed(1)} cm</em>
                  ) : (
                    <em className="w-pop">{r.pop}%</em>
                  )}
                  <b>
                    {r.min}° / {r.max}°
                  </b>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="fine">
        {t(
          'Source: Open-Meteo · Cached on this iPhone for offline viewing.|資料來源：Open-Meteo，會自動快取喺呢部 iPhone 方便離線查看。',
        )}
      </p>
    </div>
  )
}

const PHRASE_GROUPS = [
  {
    key: 'eat',
    title: 'Dining|餐廳點餐',
    items: [
      ['2名です。', 'Ni-mei desu', 'Two people, please.|兩位，唔該。'],
      [
        '牛肉は食べられません。豚肉・鶏肉・魚介は大丈夫です。',
        'Gyūniku wa taberaremasen',
        'No beef (pork, chicken & seafood OK).|唔食牛（豬、雞、海鮮都可以）。',
      ],
      ['お湯をいただけますか？', 'Oyu o itadakemasu ka', 'May I have hot water?|請問可以畀杯熱水嗎？'],
      ['クレジットカードは使えますか？', 'Kurejitto kādo wa tsukaemasu ka', 'Can I pay by credit card?|可以用信用卡嗎？'],
      ['お会計をお願いします。', 'Okaikei o onegaishimasu', 'Check, please.|唔該埋單。'],
    ],
  },
  {
    key: 'shop',
    title: 'Shopping|購物退稅',
    items: [
      ['免税（タックスフリー）できますか？', 'Menzei dekimasu ka', 'Is tax-free available?|請問可以辦退稅嗎？'],
      ['試着してもいいですか？', 'Shichaku shite mo ii desu ka', 'May I try this on?|可以試身嗎？'],
      ['別のサイズはありますか？', 'Betsu no saizu wa arimasu ka', 'Do you have another size?|有冇其他尺碼？'],
      ['袋をお願いします。', 'Fukuro o onegaishimasu', 'A shopping bag, please.|麻煩要個袋。'],
    ],
  },
  {
    key: 'move',
    title: 'Hotel & Ski|住宿滑雪交通',
    items: [
      ['荷物を預けられますか？', 'Nimotsu o azukeraremasu ka', 'Can we store our luggage?|可以寄存行李嗎？'],
      [
        '白馬駅までタクシーをお願いしたいです。',
        'Hakuba-eki made takushī o onegai shitai desu',
        'Could you call a taxi to Hakuba Station?|麻煩幫我哋叫的士去白馬站。',
      ],
      ['レンタルの返却は何時までですか？', 'Rentaru no henkyaku wa nanji made desu ka', 'What time are ski rentals due back?|雪具最遲幾點要還？'],
      ['すみません、ありがとうございます！', 'Sumimasen, arigatō gozaimasu', 'Excuse me / Thank you very much!|唔好意思／多謝晒！'],
    ],
  },
]

export function PhraseBook({ t, notify }) {
  const [groupKey, setGroupKey] = useState('eat')
  const [big, setBig] = useState(null)
  const currentGroup = PHRASE_GROUPS.find((g) => g.key === groupKey) || PHRASE_GROUPS[0]

  function speak(jp) {
    if (!('speechSynthesis' in window)) {
      notify('Voice playback unavailable on this browser|此瀏覽器未能播放語音')
      return
    }
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(jp)
      u.lang = 'ja-JP'
      u.rate = 0.92
      window.speechSynthesis.speak(u)
    } catch {
      notify('Could not play voice|未能播放語音')
    }
  }

  return (
    <div className="tool-card">
      <div className="chips hotel-tabs">
        {PHRASE_GROUPS.map((g) => (
          <button
            key={g.key}
            type="button"
            className="btn"
            aria-pressed={groupKey === g.key}
            onClick={() => {
              setGroupKey(g.key)
              setBig(null)
            }}
          >
            {t(g.title)}
          </button>
        ))}
      </div>

      {big ? (
        <div className="jp-card phrase-big">
          <div className="row">
            <small>{t(big[2])}</small>
            <button type="button" className="icon-btn" onClick={() => setBig(null)} aria-label={t('Close|關閉')}>
              <X size={17} />
            </button>
          </div>
          <p className="jp-main">{big[0]}</p>
          <small className="romaji">{big[1]}</small>
          <button type="button" className="action wide" onClick={() => speak(big[0])}>
            <Volume2 size={18} />
            {t('Speak in Japanese|日文發音朗讀')}
          </button>
        </div>
      ) : (
        <div className="phrase-cards">
          {currentGroup.items.map((item) => (
            <div className="phrase-card" key={item[0]}>
              <button type="button" className="phrase-body" onClick={() => setBig(item)}>
                <strong>{item[0]}</strong>
                <small>{t(item[2])}</small>
              </button>
              <div className="phrase-btns">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => speak(item[0])}
                  aria-label={t('Speak|朗讀')}
                  title={t('Speak in Japanese|日文發音')}
                >
                  <Volume2 size={17} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setBig(item)}
                  aria-label={t('Enlarge|放大顯示')}
                  title={t('Show big card|放大畀店員睇')}
                >
                  <Maximize2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="fine">
        {t(
          'Tap any phrase to enlarge for staff, or tap the speaker for iPhone Japanese voice.|撳句子可放大畀日本店員睇，撳喇叭可以用 iPhone 讀出日文。',
        )}
      </p>
    </div>
  )
}

export function calcSplit(expenses = [], rate = 0.051) {
  let totalJpy = 0
  let pingPaid = 0
  let hungPaid = 0
  let pingOwes = 0
  let hungOwes = 0
  for (const e of expenses) {
    const amt = Number(e.amount) || 0
    if (amt <= 0) continue
    totalJpy += amt
    if (e.payer === 'hung') hungPaid += amt
    else pingPaid += amt
    if (e.split === 'ping') {
      pingOwes += amt
    } else if (e.split === 'hung') {
      hungOwes += amt
    } else {
      pingOwes += amt / 2
      hungOwes += amt / 2
    }
  }
  const pingNetJpy = pingPaid - pingOwes
  return {
    totalJpy,
    totalHkd: totalJpy * rate,
    pingPaid,
    hungPaid,
    pingNetJpy,
    pingNetHkd: pingNetJpy * rate,
  }
}

export function ExpenseModal({ t, expenses = [], setExpenses, notify }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [payer, setPayer] = useState('ping')
  const [split, setSplit] = useState('aa')
  const rate = (() => {
    try {
      return Number(localStorage.getItem('winter26:rate')) || 0.051
    } catch {
      return 0.051
    }
  })()

  const summary = calcSplit(expenses, rate)

  function addExpense(e) {
    e.preventDefault()
    const amt = Math.round(Number(amount))
    if (!amt || amt <= 0) return
    const item = {
      id: 'ex-' + Date.now(),
      title: title.trim() || t('Expense|消費'),
      amount: amt,
      payer,
      split,
      at: new Date().toISOString().slice(5, 10).replace('-', '/'),
    }
    setExpenses([item, ...expenses])
    setTitle('')
    setAmount('')
    notify('Expense saved|已記錄支出')
  }

  function removeExpense(id) {
    setExpenses(expenses.filter((x) => x.id !== id))
    notify('Expense removed|已刪除紀錄')
  }

  async function copySummary() {
    const lines = [
      t(`Trip Expenses · Total ¥${summary.totalJpy.toLocaleString('en-US')} (≈HK$${summary.totalHkd.toFixed(0)})|日本之旅記帳 · 總計 ¥${summary.totalJpy.toLocaleString('en-US')}（約 HK$${summary.totalHkd.toFixed(0)}）`),
      ...expenses.map(
        (x) =>
          `• ${x.title}: ¥${x.amount.toLocaleString('en-US')} (${x.payer === 'hung' ? 'Hung' : t('Ping|平')} · ${x.split === 'aa' ? 'AA' : x.split === 'hung' ? 'Hung' : t('Ping|平')})`,
      ),
      Math.abs(summary.pingNetJpy) < 1
        ? t('All settled!|已經剛剛好平手！')
        : summary.pingNetJpy > 0
          ? t(
              `Hung owes Ping ¥${Math.round(summary.pingNetJpy).toLocaleString('en-US')} (≈HK$${summary.pingNetHkd.toFixed(1)})|結算：Hung 應俾 平 ¥${Math.round(summary.pingNetJpy).toLocaleString('en-US')}（約 HK$${summary.pingNetHkd.toFixed(1)}）`,
            )
          : t(
              `Ping owes Hung ¥${Math.round(-summary.pingNetJpy).toLocaleString('en-US')} (≈HK$${(-summary.pingNetHkd).toFixed(1)})|結算：平 應俾 Hung ¥${Math.round(-summary.pingNetJpy).toLocaleString('en-US')}（約 HK$${(-summary.pingNetHkd).toFixed(1)}）`,
            ),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(lines)
      notify('Expense summary copied|已複製記帳結算')
    } catch {
      notify('Copy failed|未能複製')
    }
  }

  return (
    <div className="tool-card">
      <div className="fx-display exp-summary">
        <div className="fx-row">
          <span>{t('Total spent|旅程總支出')}</span>
          <strong>¥{summary.totalJpy.toLocaleString('en-US')}</strong>
        </div>
        <div className="fx-result">
          <span>{t('Approx. HKD|約合港幣')}</span>
          <strong>HK${summary.totalHkd.toFixed(0)}</strong>
        </div>
        <small className="fx-save">
          {Math.abs(summary.pingNetJpy) < 1
            ? t('Ping & Hung are settled!|平同 Hung 暫時剛剛好平手！')
            : summary.pingNetJpy > 0
              ? t(
                  `Settlement: Hung → Ping ¥${Math.round(summary.pingNetJpy).toLocaleString('en-US')} (≈HK$${summary.pingNetHkd.toFixed(1)})|結算：Hung 應俾 平 ¥${Math.round(summary.pingNetJpy).toLocaleString('en-US')}（約 HK$${summary.pingNetHkd.toFixed(1)}）`,
                )
              : t(
                  `Settlement: Ping → Hung ¥${Math.round(-summary.pingNetJpy).toLocaleString('en-US')} (≈HK$${(-summary.pingNetHkd).toFixed(1)})|結算：平 應俾 Hung ¥${Math.round(-summary.pingNetJpy).toLocaleString('en-US')}（約 HK$${(-summary.pingNetHkd).toFixed(1)}）`,
                )}
        </small>
      </div>

      <form className="exp-form" onSubmit={addExpense}>
        <div className="exp-tags">
          {['晚餐', '午餐', '咖啡', '便利店', '交通', '購物'].map((tag) => (
            <button key={tag} type="button" className="btn" onClick={() => setTitle(tag)}>
              {tag}
            </button>
          ))}
        </div>
        <div className="exp-inputs">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('Item (e.g. Ramen, Train)|項目（例如：拉麵、車票）')}
          />
          <input
            type="number"
            inputMode="numeric"
            min="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="¥"
          />
        </div>
        <div className="exp-selects">
          <select value={payer} onChange={(e) => setPayer(e.target.value)} aria-label={t('Paid by|誰付款')}>
            <option value="ping">{t('Paid by Ping|平 付款')}</option>
            <option value="hung">{t('Paid by Hung|Hung 付款')}</option>
          </select>
          <select value={split} onChange={(e) => setSplit(e.target.value)} aria-label={t('Split|分帳')}>
            <option value="aa">{t('Split 50/50 (AA)|AA 平分')}</option>
            <option value="ping">{t("Ping's own|平 個人")}</option>
            <option value="hung">{t("Hung's own|Hung 個人")}</option>
          </select>
        </div>
        <button className="action" disabled={!Number(amount)}>
          <Plus size={17} />
          {t('Add expense|記低呢筆支出')}
        </button>
      </form>

      {expenses.length > 0 && (
        <>
          <div className="exp-list">
            {expenses.map((x) => (
              <div key={x.id} className="exp-row">
                <div>
                  <b>{x.title}</b>
                  <small>
                    {x.at} · {x.payer === 'hung' ? 'Hung' : t('Ping|平')} {t('paid|付')} ·{' '}
                    {x.split === 'aa' ? 'AA' : x.split === 'hung' ? 'Hung' : t('Ping|平')}
                  </small>
                </div>
                <div className="exp-amt">
                  <strong>¥{x.amount.toLocaleString('en-US')}</strong>
                  <small>HK${(x.amount * rate).toFixed(0)}</small>
                </div>
                <button
                  type="button"
                  className="pack-del"
                  onClick={() => removeExpense(x.id)}
                  aria-label={t('Delete|刪除')}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn wide" onClick={copySummary}>
            <Copy size={16} />
            {t('Copy expense summary|複製記帳明細同結算')}
          </button>
        </>
      )}
    </div>
  )
}

export function QuickNearbyBar({ t }) {
  const spots = [
    [Store, 'Konbini|附近便利店', '7-Eleven OR Lawson OR FamilyMart near me'],
    [Pill, 'Drugstore|附近藥妝', 'ドラッグストア pharmacy near me'],
    [Landmark, '7-Bank ATM|附近提款機', 'Seven Bank ATM near me'],
    [TrainFront, 'Station|最近車站', 'train station near me'],
  ]
  return (
    <div className="quick-sos">
      <small>{t('One-tap search around your current location:|一撳搵你目前位置附近：')}</small>
      <div className="sos-grid">
        {spots.map(([Icon, label, q]) => (
          <a
            key={q}
            className="btn"
            href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)}
            target="_blank"
            rel="noreferrer"
          >
            <Icon size={16} />
            {t(label)}
          </a>
        ))}
      </div>
    </div>
  )
}

export function AskGeminiModal({
  d,
  days,
  notes,
  weather,
  cafeNotes,
  essentials,
  expenses,
  statuses,
  dateForDay,
  titleForDay,
  t,
  notify,
}) {
  const [includeFullTrip, setIncludeFullTrip] = useState(true)
  const [question, setQuestion] = useState('')
  const [copied, setCopied] = useState(false)

  const hotel = hotelForDay(d)
  const w = dayWeatherSummary(weather, d)
  const weatherText = w
    ? `${w.min}°C–${w.max}°C，${t(weatherMeta(w.code).label)}${w.snow > 0.2 ? `，降雪約 ${w.snow.toFixed(1)} cm` : ''}`
    : ''
  const anchor = places[hotel.id] || places[30]
  const nearbyNames = nearbyPlaces(anchor.point, { maxKm: 10 })
    .filter((p) => p.kind === 'food' || p.kind === 'cafe' || p.kind === 'animal')
    .slice(0, 12)
    .map((p) => placeName(p, t))

  const promptText = buildGeminiPrompt({
    d,
    days,
    notes,
    hotel,
    allHotels: hotels,
    allPlacesList: allPlaces.filter((p) => p.id !== 4),
    cafeNotes,
    essentials,
    expenses,
    weatherText,
    nearbyNames,
    includeFullTrip,
    question,
    dateForDay,
    titleForDay,
    placeLabel: (id) => placeName(places[id], t),
    placeAreaLabel: (p) => placeArea(p, t),
    statusLabel: (st) => t(statuses?.[st] || st),
    t,
  })

  const fullDocText = includeFullTrip
    ? promptText
    : buildGeminiPrompt({
        d,
        days,
        notes,
        hotel,
        allHotels: hotels,
        allPlacesList: allPlaces.filter((p) => p.id !== 4),
        cafeNotes,
        essentials,
        expenses,
        weatherText,
        nearbyNames,
        includeFullTrip: true,
        question: '',
        dateForDay,
        titleForDay,
        placeLabel: (id) => placeName(places[id], t),
        placeAreaLabel: (p) => placeArea(p, t),
        statusLabel: (st) => t(statuses?.[st] || st),
        t,
      })

  const quickQuestions = [
    '今日行程路線同時間會唔會太趕？點搭車最順？',
    '附近有咩唔食牛（Hung 食得）嘅餐廳／晚餐推介？',
    '我陣間貼日文餐牌相，幫我譯做廣東話同標記邊啲無牛。',
    '如果今日落雨／落大雪，有咩室內備案建議？',
  ]

  async function copyPrompt(openGemini = false) {
    try {
      await navigator.clipboard.writeText(promptText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
      notify(
        openGemini
          ? 'Full trip copied! Paste into Gemini|已複製完整行程！喺 Gemini 貼上就問得'
          : 'Copied! Paste into Gemini App|已複製！直接去 Gemini App 貼上即可',
      )
    } catch {
      notify('Select and copy the preview text below|請展開下方預覽手動複製')
    }
    if (openGemini) {
      window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer')
    }
  }

  function downloadMarkdown() {
    const blob = new Blob([fullDocText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'japan-trip-full-guide.md'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Downloaded japan-trip-full-guide.md|已下載完整行程知識檔（可上傳去 Gemini Gem）')
  }

  return (
    <div className="tool-card">
      <p className="fine tool-intro">
        {t(
          'Packs 100% of your trip facts—every stop’s details (flights, seats, trains, ski rules), all 70+ places, hotels, café notes, essentials & your live edits—cleanly for Gemini without code noise.|會將網站入面 100% 全部旅遊資料（9 日完整詳情、航班座位、車次、滑雪規則、全部 70+ 地點備註、三間酒店、旅遊須知＋你啱啱改過嘅行程）一次過打包，比讀 GitHub 程式碼更乾淨準確！',
        )}
      </p>

      <div className="chips hotel-tabs">
        <button
          type="button"
          className="btn"
          aria-pressed={includeFullTrip}
          onClick={() => setIncludeFullTrip(true)}
        >
          {t('100% Full trip (recommended)|完整全部資料 100%（推薦）')}
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={!includeFullTrip}
          onClick={() => setIncludeFullTrip(false)}
        >
          {t(`Day ${d + 1} only|只帶今日（第 ${d + 1} 日）`)}
        </button>
      </div>

      <div className="exp-tags gemini-chips">
        {quickQuestions.map((q) => (
          <button
            key={q}
            type="button"
            className="btn"
            aria-pressed={question === q}
            onClick={() => setQuestion(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <label>
        {t('Your question (optional)|你想問咩？（可留空，入到 Gemini 先問或影餐牌）')}
        <textarea
          rows="3"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t('e.g. Which train exit is closest? Any good ramen nearby?|例如：邊個出口最近？附近仲有咩無牛宵夜？')}
        />
      </label>

      <div className="link-set">
        <button type="button" className="action" onClick={() => copyPrompt(true)}>
          <Sparkles size={17} />
          {t('Copy & open Gemini|複製完整資料並打開 Gemini')}
          <ExternalLink size={15} />
        </button>
        <button type="button" className="btn wide" onClick={() => copyPrompt(false)}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {t(
            copied
              ? 'Copied! Open your Gemini App to paste|已複製！直接去 iPhone Gemini App 貼上'
              : 'Copy only (for iPhone Gemini App)|淨係複製（貼入 iPhone Gemini App）',
          )}
        </button>
        <button type="button" className="btn wide" onClick={downloadMarkdown}>
          <Download size={16} />
          {t('Download .md file (for Gemini Gem)|下載完整 .md 知識檔（上傳做 Gemini Gem）')}
        </button>
      </div>

      <details className="gemini-preview">
        <summary>
          {t(
            `Preview prompt (${promptText.length.toLocaleString('en-US')} chars)|預覽傳畀 Gemini 嘅內容（${promptText.length.toLocaleString('en-US')} 字）`,
          )}
        </summary>
        <textarea readOnly rows="8" value={promptText} />
      </details>
    </div>
  )
}
