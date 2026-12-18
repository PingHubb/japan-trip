import React, { useState } from 'react'
import { Check, Copy, Navigation, MapPin, Coins, UtensilsCrossed, Building2 } from 'lucide-react'
import { places, directions, appleMapsDirections, pinLink } from './places'
import { QuickNearbyBar } from './MoreTools'

export const hotels = [
  {
    id: 30,
    days: [0, 1, 2],
    jpName: 'ホテルサンルートステラ上野',
    enName: 'Hotel Sunroute Stellar Ueno',
    zhName: '上野燦路都星辰酒店',
    jpAddr: '〒110-0005 東京都台東区上野7-7-1',
    note: '2 min walk from JR Ueno Asakusa Exit|JR 上野站淺草口步行約 2 分鐘',
  },
  {
    id: 38,
    days: [3, 4, 5, 6],
    jpName: 'ザ・ファット・パッカーズ (The Phat Packers)',
    enName: 'The Phat Packers',
    zhName: 'The Phat Packers 旅館（栂池高原）',
    jpAddr: '〒399-9422 長野県北安曇郡小谷村千国乙12840-1',
    note: 'Near Tsugaike Gondola base; confirm taxi/shuttle to Hakuba Station|栂池高原纜車山腳附近，退房前確認往白馬站接送或的士',
  },
  {
    id: 'sho',
    days: [7, 8],
    jpName: '美ヶ原温泉 ホテル翔峰',
    enName: 'Hotel Shoho',
    zhName: '美ヶ原溫泉 翔峰飯店（松本）',
    jpAddr: '〒390-0221 長野県松本市里山辺527',
    note: 'Free shuttle from Matsumoto Castle Exit at 16:00 / 17:00|松本站お城口迴旋處接駁巴士 16:00／17:00',
  },
]

export function hotelForDay(d) {
  return hotels.find((h) => h.days.includes(d)) || hotels[0]
}

export function NoBeefCard({ t, notify }) {
  const fullJp =
    'すみません、牛肉が食べられません。牛肉・牛だし・牛脂が入っていない料理はありますか？豚肉・鶏肉・魚介は大丈夫です。'
  async function copyJp() {
    try {
      await navigator.clipboard.writeText(fullJp)
      notify('Copied Japanese message|已複製日文句子')
    } catch {
      notify('Show this card directly to staff|直接向店員展示呢張卡即可')
    }
  }
  return (
    <div className="tool-card">
      <p className="fine tool-intro">
        {t('Show this screen directly to restaurant staff:|點餐時直接將呢個畫面畀日本店員睇：')}
      </p>
      <div className="jp-card nobeef-card">
        <div className="jp-badge">
          <UtensilsCrossed size={18} />
          <span>NO BEEF · 牛肉NG</span>
        </div>
        <p className="jp-main">
          すみません、
          <br />
          <strong>牛肉は食べられません。</strong>
        </p>
        <p className="jp-sub">
          牛肉・牛だし・牛脂が入っていない料理はありますか？
        </p>
        <div className="jp-ok">
          <span>✓ 豚肉 OK</span>
          <span>✓ 鶏肉 OK</span>
          <span>✓ 魚介・野菜 OK</span>
        </div>
      </div>
      <div className="phrase-list">
        <div>
          <strong>スープに牛だしは入っていますか？</strong>
          <small>{t('Does this soup contain beef stock?|湯底有冇用牛骨／牛高湯？')}</small>
        </div>
        <div>
          <strong>牛肉を抜いてもらえますか？</strong>
          <small>{t('Could you leave out the beef?|可唔可以走牛肉？')}</small>
        </div>
        <div>
          <strong>ありがとうございます！</strong>
          <small>{t('Thank you!|唔該晒！')}</small>
        </div>
      </div>
      <button type="button" className="btn wide" onClick={copyJp}>
        <Copy size={17} />
        {t('Copy Japanese text|複製日文句子')}
      </button>
    </div>
  )
}

export function YenConverter({ t }) {
  const [jpy, setJpy] = useState('3000')
  const [rate, setRate] = useState(() => {
    try {
      return localStorage.getItem('winter26:rate') || '0.051'
    } catch {
      return '0.051'
    }
  })
  const [taxFree, setTaxFree] = useState(false)
  const numJpy = Math.max(0, Number(String(jpy).replace(/,/g, '')) || 0)
  const numRate = Math.max(0.001, Number(rate) || 0.051)
  const effectiveJpy = taxFree ? numJpy / 1.1 : numJpy
  const hkd = effectiveJpy * numRate

  function updateRate(val) {
    setRate(val)
    try {
      localStorage.setItem('winter26:rate', val)
    } catch {}
  }

  return (
    <div className="tool-card">
      <div className="fx-display">
        <div className="fx-row">
          <span>{t('Japanese Yen|日圓')}</span>
          <strong>¥{Math.round(effectiveJpy).toLocaleString('en-US')}</strong>
        </div>
        <div className="fx-result">
          <span>{t('Approx. HKD|約合港幣')}</span>
          <strong>HK${hkd.toFixed(1)}</strong>
        </div>
        {taxFree && (
          <small className="fx-save">
            {t(
              `10% tax-free applied (saves ~HK$${((numJpy - effectiveJpy) * numRate).toFixed(1)})|已扣 10% 消費稅（慳約 HK$${((numJpy - effectiveJpy) * numRate).toFixed(1)}）`,
            )}
          </small>
        )}
      </div>
      <label>
        {t('Amount in JPY (¥)|輸入日圓金額 (¥)')}
        <input
          type="number"
          inputMode="decimal"
          min="0"
          value={jpy}
          onChange={(e) => setJpy(e.target.value)}
          placeholder="3000"
        />
      </label>
      <div className="fx-presets">
        {[500, 1000, 2000, 3000, 5000, 10000, 20000].map((v) => (
          <button
            key={v}
            type="button"
            className="btn"
            aria-pressed={Number(jpy) === v}
            onClick={() => setJpy(String(v))}
          >
            ¥{v.toLocaleString('en-US')}
          </button>
        ))}
      </div>
      <label className="original fx-toggle">
        <input type="checkbox" checked={taxFree} onChange={(e) => setTaxFree(e.target.checked)} />
        {t('Show 10% tax-free price (≥ ¥5,500)|計埋 10% 退稅價（滿 ¥5,500）')}
      </label>
      <label className="fx-rate">
        <span>
          <Coins size={15} /> {t('Exchange rate (1 JPY → HKD)|匯率設定（每 1 日圓兌港幣）')}
        </span>
        <input
          type="number"
          inputMode="decimal"
          step="0.001"
          min="0.01"
          max="0.2"
          value={rate}
          onChange={(e) => updateRate(e.target.value)}
        />
      </label>
      <p className="fine">
        {t(
          'Works 100% offline. Adjust the rate anytime to match your card or cash rate.|完全離線可用，可隨時改做你信用卡或換匯實際匯率。',
        )}
      </p>
    </div>
  )
}

export function HotelTaxiCard({ d, t, notify }) {
  const [selectedIdx, setSelectedIdx] = useState(() => {
    const idx = hotels.findIndex((h) => h.days.includes(d))
    return idx >= 0 ? idx : 0
  })
  const h = hotels[selectedIdx]
  const p = places[h.id]

  async function copyAddr() {
    try {
      await navigator.clipboard.writeText(`${h.jpName}\n${h.jpAddr}`)
      notify('Hotel address copied|已複製酒店日文地址')
    } catch {
      notify('Show this card to the driver|直接向司機展示畫面即可')
    }
  }

  return (
    <div className="tool-card">
      <div className="chips hotel-tabs">
        {hotels.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="btn"
            aria-pressed={selectedIdx === idx}
            onClick={() => setSelectedIdx(idx)}
          >
            <Building2 size={15} />
            {idx === 0 ? t('Ueno|上野') : idx === 1 ? t('Tsugaike|栂池') : t('Matsumoto|松本')}
          </button>
        ))}
      </div>
      <div className="jp-card taxi-card">
        <small className="jp-taxi-lead">運転手さんへ · こちらまでお願いします</small>
        <p className="jp-hotel-name">{h.jpName}</p>
        <p className="jp-hotel-addr">{h.jpAddr}</p>
        <small className="jp-hotel-en">
          {t(`${h.enName}|${h.zhName}`)}
        </small>
      </div>
      <p className="fine">{t(h.note)}</p>
      <div className="link-set">
        <a href={directions(p, null, 'transit')} target="_blank" rel="noreferrer" className="action">
          <Navigation size={17} />
          {t('Google Maps directions|Google 導航返酒店')}
        </a>
        <a href={appleMapsDirections(p, 'transit')} target="_blank" rel="noreferrer" className="btn">
          <MapPin size={17} />
          {t('Apple Maps|Apple 地圖')}
        </a>
        <button type="button" className="btn" onClick={copyAddr}>
          <Copy size={17} />
          {t('Copy address|複製地址')}
        </button>
      </div>
      <QuickNearbyBar t={t} />
    </div>
  )
}
