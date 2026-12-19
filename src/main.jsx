import React, { useState, useEffect, useRef, useMemo, createContext, useContext } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CalendarDays,
  MapPin,
  Ticket,
  Luggage,
  Share2,
  Map as MapIcon,
  Plane,
  BusFront,
  TrainFront,
  BedDouble,
  Utensils,
  ShoppingBag,
  Coffee,
  MountainSnow,
  Bell,
  ChevronRight,
  ChevronLeft,
  Plus,
  X,
  Check,
  Clock3,
  Route,
  Navigation,
  ExternalLink,
  Heart,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowLeftRight,
  Search,
  LocateFixed,
  Star,
  Copy,
  Trash2,
  NotebookPen,
  Link2,
  Globe2,
  CheckCircle2,
  Info,
  CalendarPlus,
  Send,
  MapPinned,
  Compass,
  Crosshair,
  Footprints,
  Coins,
  UtensilsCrossed,
  Building2,
  RefreshCw,
  MessageSquareText,
  Receipt,
  CloudSun,
  Sparkles,
  PhoneCall,
  PawPrint,
} from 'lucide-react'
import { TravelMap, dayPins } from './Map'
import {
  places,
  allPlaces,
  zhNames,
  areaZh,
  placeName,
  placeArea,
  parseGoogleMapsInput,
  syncCustomPlaces,
  kindNames,
  picks,
  artFor,
  km,
  distance,
  estimateTravel,
  travelAdvice,
  pinLink,
  directions,
  appleMapsDirections,
} from './places'
import {
  buildDays,
  weekdays,
  locations,
  titles,
  choices,
  options,
  animalCafes,
  homes,
  statuses,
} from './days'
import { Packing } from './Packing'
import { AnchorSelect, NearbyPreview, NearbyExplorer } from './Nearby'
import { NoBeefCard, YenConverter, HotelTaxiCard } from './TripTools'
import {
  useTripWeather,
  dayWeatherSummary,
  weatherMeta,
  WeatherModal,
  PhraseBook,
  ExpenseModal,
  AskGeminiModal,
} from './MoreTools'
import { encodeTripSync, decodeTripSync } from './sync'
import './style.css'

const Trip = createContext()
const useTrip = () => useContext(Trip)
const icons = {
  flight: Plane,
  rail: TrainFront,
  bus: BusFront,
  stay: BedDouble,
  food: Utensils,
  cafe: Coffee,
  animal: PawPrint,
  shop: ShoppingBag,
  bag: Luggage,
  ski: MountainSnow,
  todo: Bell,
  pin: MapPin,
}
const sections = [
  ['Itinerary|行程', CalendarDays],
  ['Places|地點', MapPin],
  ['Bookings|預訂', Ticket],
  ['Packing|行李', Luggage],
]
const today = () => {
  const localDate = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
  return localDate.startsWith('2026-12-') ? Number(localDate.slice(-2)) - 19 : -1
}
const jstNowHHMM = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(11, 16)
function stopMode(s) {
  if (s.icon === 'flight') return 'flight'
  if (s.via?.startsWith('Taxi') || s.via?.includes('shuttle')) return 'driving'
  if (s.via?.startsWith('Walk ·')) return 'walking'
  return 'transit'
}
const dateLabel = (d, t) =>
  t(weekdays[d] + ', Dec ' + (19 + d) + '|12月' + (19 + d) + '日 週' + '六日一二三四五六日'[d])
function useSaved(key, initial) {
  const k = 'winter26:' + key
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(k, JSON.stringify(value))
    } catch {
      document.body.classList.add('unsaved')
    }
  }, [k, value])
  return [value, set]
}
const artMeta = {
  flight: [Plane, 'Flight|航班'],
  rail: [TrainFront, 'Rail|鐵路'],
  bus: [BusFront, 'Bus|巴士'],
  transit: [TrainFront, 'Transit|交通'],
  stay: [BedDouble, 'Stay|住宿'],
  food: [Utensils, 'Food|美食'],
  cafe: [Coffee, 'Café|咖啡'],
  animal: [PawPrint, 'Animal|動物'],
  shop: [ShoppingBag, 'Shop|購物'],
  bag: [Luggage, 'Gear|裝備'],
  ski: [MountainSnow, 'Ski|滑雪'],
  todo: [Bell, 'Todo|提醒'],
  pin: [MapPin, 'Sight|景點'],
  visit: [MapPin, 'Sight|景點'],
}
function Art({ kind = 'pin' }) {
  const { t } = useTrip()
  const [Icon, label] = artMeta[kind] || artMeta.pin
  return (
    <div aria-hidden="true" className={'art art-tile art-' + kind}>
      <Icon size={24} strokeWidth={2.1} />
      <span>{t(label)}</span>
    </div>
  )
}
const Out = ({ to, children, className = 'action' }) => (
  <a href={to} className={className} target="_blank" rel="noreferrer">
    {children}
  </a>
)
function Tag({ s }) {
  const { t, done, d } = useTrip()
  const complete = done[d + '-' + s.id]
  return (
    <span className={'tag ' + (complete ? 'booked' : s.status)}>
      {(complete || s.status === 'booked') && <Check size={13} strokeWidth={3} />}
      {t(complete ? 'Done|完成' : statuses[s.status])}
    </span>
  )
}

function App() {
  const [zh, setZh] = useSaved('langZh', true),
    [plan, setPlan] = useSaved('plan', {}),
    [extras, setExtras] = useSaved('extra', {}),
    [swaps, setSwaps] = useSaved('swaps', {}),
    [edits, setEdits] = useSaved('edits', {}),
    [customPlaces, setCustomPlaces] = useSaved('customPlaces', []),
    [hearts, setHearts] = useSaved('hearts', picks),
    [done, setDone] = useSaved('done', {}),
    [notes, setNotes] = useSaved('notes', {}),
    [checks, setChecks] = useSaved('packed', {}),
    [customPacking, setCustomPacking] = useSaved('customPacking', []),
    [expenses, setExpenses] = useSaved('expenses', [])
  const { weather, loading: weatherLoading, refresh: refreshWeather } = useTripWeather()
  const [jstClock, setJstClock] = useState(jstNowHHMM)
  useEffect(() => {
    const id = setInterval(() => setJstClock(jstNowHHMM()), 30_000)
    return () => clearInterval(id)
  }, [])
  const [incomingSync, setIncomingSync] = useState(() =>
    location.hash.startsWith('#sync=') ? decodeTripSync(location.hash.slice(6)) : null,
  )
  const query = Number(new URLSearchParams(location.search).get('day')) - 1
  const [d, setDay] = useState(() => [query, today(), 0].find((v) => v >= 0 && v <= 8 && Number.isInteger(v)))
  const [tab, setTab] = useState(0),
    [stack, setStack] = useState([]),
    [toast, msg] = useState(''),
    [online, setOnline] = useState(navigator.onLine)
  const timer = useRef(),
    tabs = useRef()
  const t = (text = '') => text.split('|')[zh ? 1 : 0] || text.split('|')[0]
  syncCustomPlaces(customPlaces)
  const days = useMemo(() => buildDays(plan, extras, swaps, edits), [plan, extras, swaps, edits, customPlaces])
  const day = days[d],
    flight = d === 0 || d === 8
  const pins = dayPins(day),
    route = flight ? (d === 0 ? ['hkg', 'tpe', 'nrt'] : ['hnd', 'hkg']).map((id) => places[id]) : pins
  const open = (type, data = {}) => setStack((s) => [...s, { type, ...data }])
  const back = () => setStack((s) => s.slice(0, -1)),
    close = () => setStack([])
  const notify = (value) => {
    msg(t(value))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => msg(''), 2600)
  }
  const changeTab = (n) => {
    setTab(n)
    close()
    scrollTo(0, 0)
  }
  function goTo(i, focus = false) {
    if (i < 0 || i > 8) return
    setTab(0)
    setDay(i)
    close()
    if (location.protocol !== 'file:') history.replaceState(null, '', '?day=' + (i + 1) + location.hash)
    requestAnimationFrame(() => {
      const e = tabs.current
      if (e && (focus || e.getBoundingClientRect().top <= 2))
        scrollTo(0, window.scrollY + document.querySelector('.hero').getBoundingClientRect().bottom)
    })
  }
  useEffect(() => {
    let el = tabs.current?.querySelector('[aria-pressed=true]')
    if (el)
      el.parentElement.scrollLeft = el.offsetLeft - el.parentElement.clientWidth / 2 + el.offsetWidth / 2
  }, [d, tab])
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-TW' : 'en'
  }, [zh])
  useEffect(() => {
    function update() {
      setOnline(navigator.onLine)
    }
    window.addEventListener('offline', update)
    window.addEventListener('online', update)
    return () => {
      window.removeEventListener('offline', update)
      window.removeEventListener('online', update)
    }
  }, [])
  const modal = stack.at(-1)
  const swapStop = (dayIndex, stopId, p) => {
    setSwaps((prev) => ({
      ...prev,
      [dayIndex]: { ...(prev[dayIndex] || {}), [stopId]: p.id },
    }))
    notify(`Changed stop to ${p.name}|已將行程改為${zhNames[p.id] || p.name}`)
  }
  const restoreStop = (dayIndex, stopId) => {
    setSwaps((prev) => {
      const nextDay = { ...(prev[dayIndex] || {}) }
      delete nextDay[stopId]
      return { ...prev, [dayIndex]: nextDay }
    })
    notify('Restored original stop|已還原原本行程')
  }
  const moveStop = (dayIndex, stopId, delta) => {
    const currentList = days[dayIndex].map((item) => item.id)
    const idx = currentList.indexOf(stopId)
    const nextIdx = idx + delta
    if (idx < 0 || nextIdx < 0 || nextIdx >= currentList.length) return
    const nextOrder = [...currentList]
    ;[nextOrder[idx], nextOrder[nextIdx]] = [nextOrder[nextIdx], nextOrder[idx]]
    setEdits((prev) => ({
      ...prev,
      order: { ...(prev.order || {}), [dayIndex]: nextOrder },
    }))
    notify(delta < 0 ? 'Moved stop up|已將行程向上移' : 'Moved stop down|已將行程向下移')
  }
  const deleteStop = (dayIndex, stopObj) => {
    if (stopObj.custom) {
      setExtras((prev) => ({
        ...prev,
        [dayIndex]: (prev[dayIndex] || []).filter((x) => x.place !== stopObj.place || x.time !== stopObj.time),
      }))
    } else {
      setEdits((prev) => {
        const prevHidden = prev.hidden?.[dayIndex] || []
        const nextHidden = prevHidden.includes(stopObj.id) ? prevHidden : [...prevHidden, stopObj.id]
        const prevOrder = prev.order?.[dayIndex]
        const nextOrder = Array.isArray(prevOrder) ? prevOrder.filter((id) => id !== stopObj.id) : prevOrder
        return {
          ...prev,
          hidden: { ...(prev.hidden || {}), [dayIndex]: nextHidden },
          ...(nextOrder ? { order: { ...(prev.order || {}), [dayIndex]: nextOrder } } : {}),
        }
      })
    }
    setDone((prev) => ({ ...prev, [dayIndex + '-' + stopObj.id]: false }))
    notify('Stop deleted|已刪除行程')
  }
  const resetDayEdits = (dayIndex) => {
    setEdits((prev) => {
      const nextHidden = { ...(prev.hidden || {}) }
      const nextOrder = { ...(prev.order || {}) }
      delete nextHidden[dayIndex]
      delete nextOrder[dayIndex]
      return { ...prev, hidden: nextHidden, order: nextOrder }
    })
    notify('Restored day order & deleted stops|已還原當日原本次序同已刪行程')
  }
  const addCustomPlace = (item) => {
    const id = 'custom-' + Date.now()
    const next = [...customPlaces, { ...item, id }]
    syncCustomPlaces(next)
    setCustomPlaces(next)
    notify(`Added place: ${item.name}|已新增地點：${item.name}`)
    return id
  }
  const deleteCustomPlace = (id) => {
    const next = customPlaces.filter((c) => c.id !== id)
    syncCustomPlaces(next)
    setCustomPlaces(next)
    setHearts((prev) => prev.filter((x) => x !== id))
    setExtras((prev) =>
      Object.fromEntries(Object.entries(prev).map(([dayK, list]) => [dayK, (list || []).filter((x) => x.place !== id)])),
    )
    setSwaps((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([dayK, mapObj]) => [
          dayK,
          Object.fromEntries(Object.entries(mapObj || {}).filter(([, pId]) => pId !== id)),
        ]),
      ),
    )
    notify('Custom place deleted|已刪除自訂地點')
  }
  const applySync = () => {
    if (!incomingSync) return
    setPlan(incomingSync.plan || {})
    setSwaps(incomingSync.swaps || {})
    setExtras(incomingSync.extras || {})
    if (incomingSync.edits) setEdits(incomingSync.edits)
    syncCustomPlaces(incomingSync.customPlaces || [])
    setCustomPlaces(incomingSync.customPlaces || [])
    if (incomingSync.expenses?.length) setExpenses(incomingSync.expenses)
    setIncomingSync(null)
    if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname + location.search)
    notify('Synced shared trip updates!|已套用旅伴分享嘅最新行程！')
  }
  const dismissSync = () => {
    setIncomingSync(null)
    if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname + location.search)
  }
  const context = {
    zh,
    t,
    d,
    days,
    day,
    goTo,
    changeTab,
    route,
    pins,
    flight,
    open,
    back,
    close,
    notify,
    plan,
    setPlan,
    extras,
    setExtras,
    swaps,
    swapStop,
    restoreStop,
    edits,
    moveStop,
    deleteStop,
    resetDayEdits,
    customPlaces,
    addCustomPlace,
    deleteCustomPlace,
    hearts,
    setHearts,
    done,
    setDone,
    notes,
    setNotes,
    checks,
    setChecks,
    customPacking,
    setCustomPacking,
    expenses,
    setExpenses,
    weather,
    weatherLoading,
    refreshWeather,
  }
  return (
    <Trip.Provider value={context}>
      <header>
        <div className="wrap top">
          <button className="brand" onClick={() => changeTab(0)}>
            <img src={import.meta.env.BASE_URL + 'fuji.svg'} alt="" />
            Japan Trip
          </button>
          <nav>
            {sections.map(([name, Icon], i) => (
              <button key={name} aria-current={i === tab ? 'page' : undefined} onClick={() => changeTab(i)}>
                <Icon size={19} />
                {t(name)}
              </button>
            ))}
          </nav>
          <div className="utils">
            <button
              className="language"
              onClick={() => setZh(!zh)}
              aria-label={zh ? 'Switch to English' : '切換繁體中文'}
            >
              <Globe2 size={18} />
              {zh ? 'EN' : '繁中'}
            </button>
            <button
              className="icon-btn"
              onClick={() => open('share')}
              title={t('Share day|分享行程')}
              aria-label={t('Share day|分享行程')}
            >
              <Share2 size={19} />
            </button>
            <button
              className="couple"
              onClick={() => open('travel')}
              aria-label={t('Ping and Hung · trip essentials|平同 Hung · 旅遊資料')}
            >
              <span>👦🏻</span>
              <span>🐻</span>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {!online && (
          <p className="notice">
            {t(
              'Offline · the plan is here. Maps and live directions need internet.|離線 · 行程仍然可用，地圖同即時導航需要上網。',
            )}
          </p>
        )}
        {incomingSync && (
          <div className="sync-banner" role="region" aria-label={t('Shared trip sync|同步行程')}>
            <div>
              <strong>{t('Shared trip updates ready|收到旅伴分享嘅最新行程')}</strong>
              <small>
                {t(
                  'Apply their café/stop choices and custom places to this phone?|要將佢嘅方案、替換地點同自訂名單套用到呢部手機嗎？',
                )}
              </small>
            </div>
            <div className="sync-actions">
              <button className="action" onClick={applySync}>
                <RefreshCw size={15} />
                {t('Apply|套用同步')}
              </button>
              <button className="btn" onClick={dismissSync}>
                {t('Dismiss|略過')}
              </button>
            </div>
          </div>
        )}
        <p className="save-warning">
          {t(
            'Browser storage is unavailable. Changes last until you reload.|瀏覽器未能儲存，重新載入後會失去更改。',
          )}
        </p>
        {tab === 0 && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <h1>
                  {t('Winter in Japan|冬日日本')}
                  <span className="seal">冬旅</span>
                </h1>
                <p>
                  <CalendarDays />
                  {t('Dec 19 – 27, 2026|2026 年 12 月 19 – 27 日')}
                  <i /> {t('9 days|9 日')}
                </p>
                <p>
                  <MapPin />
                  {t('Tokyo|東京')}
                  <ArrowRight />
                  {t('Hakuba|白馬')}
                  <ArrowRight />
                  {t('Matsumoto|松本')}
                </p>
                <div className="hero-live">
                  <Clock3 size={14} />
                  <span>
                    {t(`Japan time ${jstClock} (JST)|日本時間 ${jstClock} (快香港 1 小時)`)}
                  </span>
                </div>
              </div>
            </section>
            <div className="days" ref={tabs}>
              <div className="scroller">
                {locations.map((loc, i) => (
                  <button key={i} onClick={() => goTo(i)} aria-pressed={i === d}>
                    <span>
                      {dateLabel(i, t)}
                      {i === today() && <em className="today-dot">{t('Today|今日')}</em>}
                    </span>
                    <strong>{t(loc)}</strong>
                  </button>
                ))}
              </div>
            </div>
            <Schedule />
          </>
        )}
        {tab === 1 && <Explore />}
        {tab === 2 && <Bookings />}
        {tab === 3 && <Packing {...context} />}
      </main>
      {modal && <Modal key={stack.length} data={modal} nested={stack.length > 1} />}
      {toast && !modal && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </Trip.Provider>
  )
}
function Schedule() {
  const {
    t,
    d,
    days,
    day,
    flight,
    route,
    open,
    goTo,
    notes,
    done,
    setDone,
    notify,
    swapStop,
    edits,
    moveStop,
    deleteStop,
    resetDayEdits,
    customPlaces,
    weather,
    expenses,
  } = useTrip()
  const dayWeather = dayWeatherSummary(weather, d)
  const wInfo = dayWeather ? weatherMeta(dayWeather.code) : null
  const [mapView, setMapView] = useState(false)
  const [ground, setGround] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const hasDayEdits = !!(edits?.hidden?.[d]?.length || edits?.order?.[d]?.length)
  const swipe = useRef(null)
  const isToday = d === today()
  const nowTime = isToday ? jstNowHHMM() : null
  const doneCount = day.filter((s) => done[d + '-' + s.id]).length
  const nextStop =
    (isToday && day.find((s) => !done[d + '-' + s.id] && s.time >= nowTime)) ||
    day.find((s) => !done[d + '-' + s.id]) ||
    null
  function onTouchStart(e) {
    if (e.touches.length !== 1) return
    const target = e.target
    if (target.closest?.('.map-shell, .scroller, .quick-bar, .chips, input, select, textarea')) return
    swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  function onTouchEnd(e) {
    if (!swipe.current || !e.changedTouches.length) return
    const dx = e.changedTouches[0].clientX - swipe.current.x
    const dy = e.changedTouches[0].clientY - swipe.current.y
    swipe.current = null
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.7) {
      if (dx < 0 && d < 8) goTo(d + 1)
      if (dx > 0 && d > 0) goTo(d - 1)
    }
  }
  function jumpToStop(id) {
    const el = document.getElementById('stop-' + id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const local = flight && ground
  const shown = local
    ? dayPins(day.filter((s) => s.icon !== 'flight' && (d !== 0 || s.zone === 'JST')))
    : route
  const dayList = dayPins(day)
  const defaultFocus =
    dayList.find((x) => x.kind !== 'stay' && x.kind !== 'transit') || dayList[0]
  const sequence = day.flatMap((s) =>
    !s.from || s.icon === 'flight' || (d === 0 && s.zone !== 'JST')
      ? []
      : [{ from: places[s.from], to: places[s.place], via: s.via, time: s.time }],
  )
  const flightLegs = day
    .filter((s) => s.icon === 'flight' && s.from)
    .map((s) => ({ from: places[s.from], to: places[s.place], via: s.via, time: s.time }))
  const mapSegments = flight && !local ? flightLegs : sequence
  const map = (
    <>
      <TravelMap
        t={t}
        pins={shown}
        segments={mapSegments}
        flight={flight && !local}
        dayStops={day}
        customCount={customPlaces.length}
        onSwapStop={(stopId, p) => swapStop(d, stopId, p)}
        onPin={(p) => open('place', { p })}
        expand={() => open('map', { local, pins: shown, segments: mapSegments })}
      />
      {flight && (
        <button className="switch" onClick={() => setGround(!ground)}>
          {ground ? <Plane /> : <MapPinned />}
          {t(
            ground
              ? 'Show flight route|顯示飛行路線'
              : d === 0
                ? 'Narita to Ueno|成田到上野'
                : 'Matsumoto to Haneda|松本到羽田',
          )}
          <ArrowLeftRight />
        </button>
      )}
    </>
  )
  useEffect(() => {
    setMapView(false)
    setGround(false)
  }, [d])
  return (
    <section className="itinerary">
      <div className="day-content">
        <div className="day-heading">
          <h2>
            <span>
              {t('Day |第 ')}
              {d + 1}
              {t('| 日')}
            </span>
            {t(titles[d])}
          </h2>
          <div className="day-actions">
            {today() >= 0 && d !== today() && (
              <button className="btn today-jump" onClick={() => goTo(today(), true)}>
                <CalendarDays size={16} />
                {t('Today|返今日')}
              </button>
            )}
            {options[d].length > 0 && (
              <button className="btn" onClick={() => open('plans')}>
                <ArrowLeftRight />
                {t('Plans|方案')}
              </button>
            )}
            <button className="btn mobile" onClick={() => setMapView(!mapView)}>
              {mapView ? <CalendarDays /> : <MapIcon />}
              {t(mapView ? 'List|行程' : 'Map|地圖')}
            </button>
            <button
              className="icon-btn desktop"
              onClick={() => open('note')}
              aria-label={t('Day notes|當日筆記')}
              title={t('Day notes|當日筆記')}
            >
              <NotebookPen size={19} />
            </button>
          </div>
        </div>
        {notes[d] && (
          <button className="noted" onClick={() => open('note')}>
            <NotebookPen />
            {notes[d]}
          </button>
        )}
        <div className="quick-bar" role="toolbar" aria-label={t('Quick travel tools|快捷旅遊工具')}>
          <button type="button" className="quick-pill gemini-pill" onClick={() => open('gemini')}>
            <Sparkles size={15} />
            {t('Ask Gemini|問 Gemini')}
          </button>
          <button type="button" className="quick-pill weather-pill" onClick={() => open('weather')}>
            {wInfo ? React.createElement(wInfo.Icon, { size: 15 }) : <CloudSun size={15} />}
            {dayWeather
              ? `${dayWeather.min}°/${dayWeather.max}°${dayWeather.snow > 0.2 ? ' ❄' : ''}`
              : t('Weather|天氣雪況')}
          </button>
          <button type="button" className="quick-pill beef" onClick={() => open('nobeef')}>
            <UtensilsCrossed size={15} />
            {t('No-beef card|唔食牛卡')}
          </button>
          <button type="button" className="quick-pill" onClick={() => open('hotel')}>
            <Building2 size={15} />
            {t('Hotel & nearby|酒店/便利店')}
          </button>
          <button type="button" className="quick-pill" onClick={() => open('phrases')}>
            <MessageSquareText size={15} />
            {t('JP phrases|常用日文')}
          </button>
          <button type="button" className="quick-pill" onClick={() => open('yen')}>
            <Coins size={15} />
            {t('¥ ↔ HK$|匯率')}
          </button>
          <button type="button" className="quick-pill" onClick={() => open('expenses')}>
            <Receipt size={15} />
            {expenses.length
              ? t(`Split (${expenses.length})|記帳 (${expenses.length})`)
              : t('Split|記帳')}
          </button>
          {nextStop && !mapView && (
            <button
              type="button"
              className="quick-pill progress-pill"
              onClick={() => jumpToStop(nextStop.id)}
            >
              <Clock3 size={14} />
              {doneCount > 0
                ? t(`${doneCount}/${day.length} · Next ${nextStop.time}|完成 ${doneCount}/${day.length} · ${nextStop.time}`)
                : t(`Next ${nextStop.time}|下一站 ${nextStop.time}`)}
            </button>
          )}
        </div>
        {mapView && (
          <div className="mobile mobile-route">
            {map}
            {defaultFocus && (
              <button className="switch" onClick={() => open('nearby', { p: defaultFocus })}>
                <Compass />
                {t('Explore nearby & routes|睇附近地點同路線')}
                <ChevronRight />
              </button>
            )}
            <RouteList />
          </div>
        )}
        <div
          className={mapView ? 'timeline hide-mobile' : 'timeline'}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {day.map((s, idx) => {
            const Icon = icons[s.icon],
              p = places[s.place],
              prev = places[s.from]
            const resume = done[d + '-' + s.id]
            const isUpNext = isToday && nextStop?.id === s.id
            const mode = stopMode(s)
            const legDist = prev && s.icon !== 'flight' ? km(prev.point, p.point) : null
            const rawDur = s.via.includes(' · ') ? t(s.via).split(' · ')[1].replace('allow ', '~') : ''
            const showEstDur = legDist != null && (!rawDur || /check live|即時路線/i.test(s.via))
            const durText = showEstDur ? t(estimateTravel(legDist).label) : rawDur
            const canNav = s.icon !== 'flight' && s.icon !== 'todo'
            return (
              <article
                id={'stop-' + s.id}
                className={'stop ' + s.icon + (resume ? ' complete' : '') + (isUpNext ? ' up-next' : '')}
                key={s.id}
              >
                <div className="clock">
                  <strong>{s.time}</strong>
                  <small>{s.zone === 'TPE' ? t('Taipei|台北') : s.zone}</small>
                </div>
                <div className="timeline-track">
                  <button
                    aria-label={
                      t(resume ? 'Undo completion|取消完成' : 'Mark done|標為完成') + ' ' + t(s.title)
                    }
                    onClick={() => {
                      setDone({ ...done, [d + '-' + s.id]: !resume })
                      notify(resume ? 'Marked incomplete|已取消完成' : 'Stop completed|已完成行程')
                    }}
                  >
                    {resume ? <Check /> : <Icon />}
                  </button>
                </div>
                <div className="stop-card-wrap">
                  <button className="stop-card" onClick={() => open('stop', { s })}>
                    <Art kind={s.icon} />
                    <div className="description">
                      <h3>
                        {t(s.title)}
                        {isUpNext && <em className="next-badge">{t('Up next|下一站')}</em>}
                      </h3>
                      <p>{t(s.summary)}</p>
                      <div className="facts">
                        {s.icon === 'flight' && (
                          <>
                            <span>
                              <Clock3 />
                              {t(s.via).split(' · ')[1]}
                            </span>
                            <i />
                          </>
                        )}
                        {prev && s.icon !== 'flight' && (
                          <>
                            <span>
                              <Route />
                              {distance(legDist)}
                            </span>
                            {durText && <span className="duration">· {durText}</span>}
                            <i />
                          </>
                        )}
                        <Tag s={s} />
                      </div>
                    </div>
                    <ChevronRight className="more" size={19} />
                  </button>
                  {editMode ? (
                    <div className="card-edit-controls">
                      <button
                        type="button"
                        className="edit-mini"
                        disabled={idx === 0}
                        aria-label={t('Move up|上移')}
                        onClick={() => moveStop(d, s.id, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        type="button"
                        className="edit-mini"
                        disabled={idx === day.length - 1}
                        aria-label={t('Move down|下移')}
                        onClick={() => moveStop(d, s.id, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button
                        type="button"
                        className="edit-mini danger"
                        aria-label={t('Delete stop|刪除行程')}
                        onClick={() => deleteStop(d, s)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    canNav && (
                      <a
                        className="card-nav"
                        href={directions(p, prev, mode)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t('Directions to |導航去 ') + placeName(p, t)}
                        title={t('Google Maps directions|一鍵導航')}
                      >
                        <Navigation size={16} />
                        <span>{t('Go|導航')}</span>
                      </a>
                    )
                  )}
                </div>
              </article>
            )
          })}
        </div>
        <div className="end-tools">
          {defaultFocus && (
            <button className="btn" onClick={() => open('nearby', { p: defaultFocus })}>
              <Compass />
              {t('Nearby|附近備選')}
            </button>
          )}
          <button className="btn" onClick={() => open('add')}>
            <Plus />
            {t('Add stop|加地點')}
          </button>
          <button
            className={'btn' + (editMode ? ' active' : '')}
            onClick={() => setEditMode((v) => !v)}
          >
            <ArrowLeftRight />
            {t(editMode ? 'Done editing|完成編輯' : 'Reorder / Delete|改次序／刪除')}
          </button>
          {hasDayEdits && (
            <button className="btn" onClick={() => resetDayEdits(d)}>
              <RefreshCw />
              {t('Restore day|還原當日行程')}
            </button>
          )}
          <button className="btn" onClick={() => open('note')}>
            <NotebookPen />
            {t('Day notes|當日筆記')}
          </button>
          <div className="day-nav-pair">
            {d > 0 && (
              <button className="btn prev-day" onClick={() => goTo(d - 1, true)}>
                <ChevronLeft />
                {t('Prev day|上一日')}
              </button>
            )}
            {d < 8 && (
              <button className="btn next" onClick={() => goTo(d + 1, true)}>
                {t('Next day|下一日')}
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
        <p className="fine">
          {t(
            'Local times · Distances are straight-line estimates. Tap a stop for directions or its icon to mark it done.|當地時間 · 距離為直線估算。撳地點睇交通，撳圖示標記完成。',
          )}
        </p>
      </div>
      <aside className="desktop">
        {map}
        <div className="side-tools">
          {defaultFocus && (
            <button onClick={() => open('nearby', { p: defaultFocus })}>
              <Compass />
              {t('Nearby & routes|附近備選同路線')}
              <ChevronRight />
            </button>
          )}
          <button onClick={() => open('map', { local, pins: shown, segments: mapSegments })}>
            <Route />
            {t('Route details|路線詳情')}
            <ChevronRight />
          </button>
          <button onClick={() => open('travel')}>
            <Luggage />
            {t('Trip essentials|旅遊資料')}
            <ChevronRight />
          </button>
        </div>
      </aside>
    </section>
  )
}
function RouteList() {
  const { day, t, open } = useTrip()
  return (
    <div className="route-list">
      {day.map((s) => (
        <button key={s.id} onClick={() => open('stop', { s })}>
          <strong>{s.time}</strong>
          <div>
            <b>{t(s.title)}</b>
            <small>
              {s.from
                ? t(s.via) + ' · ' + distance(km(places[s.place].point, places[s.from].point))
                : t(s.summary)}
            </small>
          </div>
          <ChevronRight />
        </button>
      ))}
      <p className="fine">
        {t(
          'Lines connect pins directly. Use directions for the actual route.|連線為直線示意。實際路徑請用導航。',
        )}
      </p>
    </div>
  )
}
function Modal({ data, nested }) {
  const ref = useRef()
  const {
    t,
    back,
    close,
    open,
    notify,
    notes,
    setNotes,
    d,
    days,
    day,
    hearts,
    flight,
    route,
    swapStop,
    customPlaces,
    expenses,
    setExpenses,
    weather,
    weatherLoading,
    refreshWeather,
  } = useTrip()
  const { type, p, s } = data
  const labels = {
    stop: 'Stop details|行程詳情',
    place: 'Place details|地點詳情',
    share: 'Share your day|分享當日行程',
    add: 'Add a stop|加入地點',
    swap: 'Replace stop|替換行程地點',
    newplace: 'Add custom place|新增自訂地點',
    plans: 'Choose a plan|選擇方案',
    note: 'Day notes|當日筆記',
    map: 'Route details|路線詳情',
    nearby: 'Nearby & routes|附近地點同路線',
    travel: 'Trip essentials|旅遊資料',
    nobeef: 'No-beef dining card|唔食牛日文卡',
    yen: 'Yen converter|日圓港幣換算',
    hotel: 'Hotel card & nearby|酒店地址同附近急救',
    weather: 'Weather & snow|日本天氣同降雪預報',
    phrases: 'Japanese phrase cards|旅遊日文閃卡',
    expenses: 'Trip expenses & split|記帳同 AA 分帳',
    gemini: 'Ask Gemini with trip info|一鍵帶行程問 Gemini',
  }
  const [note, setNote] = useState(notes[d] || '')
  useEffect(() => {
    const dialog = ref.current,
      previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      document.body.style.overflow = previous
      dialog.close()
    }
  }, [])
  return (
    <dialog
      className={type === 'stop' ? 'detail' : type}
      aria-label={t(labels[type])}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        back()
      }}
      onClick={(e) => {
        if (e.target === ref.current) back()
      }}
    >
      <div className="sheet">
        <div className="modal-top">
          {nested && (
            <button className="icon-btn" aria-label={t('Back|返回')} onClick={back}>
              <ChevronLeft />
            </button>
          )}
          <h3>{t(labels[type])}</h3>
          <button className="icon-btn" aria-label={t('Close|關閉')} onClick={close}>
            <X />
          </button>
        </div>
        <div className="modal-body">
          {type === 'stop' && <StopDetail s={s} bookDay={data.bookDay} />}
          {type === 'swap' && <SwapStopModal s={s} bookDay={data.bookDay} />}
          {type === 'place' && <PlaceDetail p={p} />}
          {type === 'plans' && <Plans />}
          {type === 'share' && <Share />}
          {type === 'travel' && <Essentials />}
          {type === 'add' && <Add p={p} />}
          {type === 'newplace' && <NewPlace />}
          {type === 'nobeef' && <NoBeefCard t={t} notify={notify} />}
          {type === 'yen' && <YenConverter t={t} />}
          {type === 'hotel' && <HotelTaxiCard d={d} t={t} notify={notify} />}
          {type === 'weather' && (
            <WeatherModal
              d={d}
              t={t}
              weather={weather}
              loading={weatherLoading}
              refresh={refreshWeather}
            />
          )}
          {type === 'phrases' && <PhraseBook t={t} notify={notify} />}
          {type === 'expenses' && (
            <ExpenseModal t={t} expenses={expenses} setExpenses={setExpenses} notify={notify} />
          )}
          {type === 'gemini' && (
            <AskGeminiModal
              d={d}
              days={days}
              notes={notes}
              weather={weather}
              cafeNotes={cafeNotes}
              essentials={essentialItems}
              expenses={expenses}
              statuses={statuses}
              dateForDay={(idx) => dateLabel(idx, t)}
              titleForDay={(idx) => t(titles[idx])}
              t={t}
              notify={notify}
            />
          )}
          {type === 'note' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setNotes({ ...notes, [d]: note })
                close()
              }}
            >
              <label>
                {dateLabel(d, t)}
                <textarea
                  rows="6"
                  maxLength={1600}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('A meeting point, dinner ideas…|集合地點、晚飯選擇…')}
                />
              </label>
              <p className="fine">
                {t(
                  'Saved in this browser. Included when you share the day as text.|儲存喺呢個瀏覽器。分享文字行程會包括筆記。',
                )}
              </p>
              <button className="action">
                <Check />
                {t('Save note|儲存筆記')}
              </button>
            </form>
          )}
          {type === 'map' && (
            <>
              <TravelMap
                full
                t={t}
                flight={flight && !data.local}
                pins={data.explore ? data.pins || route : dayPins(day)}
                segments={
                  data.explore || (flight && !data.local)
                    ? data.segments
                    : day.flatMap((s) =>
                        !s.from || s.icon === 'flight' || (d === 0 && s.zone !== 'JST')
                          ? []
                          : [{ from: places[s.from], to: places[s.place], via: s.via, time: s.time }],
                      )
                }
                explore={data.explore}
                dayStops={day}
                customCount={customPlaces.length}
                onSwapStop={data.explore ? undefined : (stopId, p) => swapStop(d, stopId, p)}
                onPin={(p) => open('place', { p })}
              />
              {!data.explore && <RouteList />}
            </>
          )}
          {type === 'nearby' && (
            <NearbyExplorer
              initialPlace={data.p}
              initialTarget={data.target}
              initialKind={data.kind}
              day={day}
              hearts={hearts}
              t={t}
              open={open}
            />
          )}
        </div>
      </div>
    </dialog>
  )
}
function LinkSet({ p, from, mode = 'transit', url }) {
  const { t } = useTrip()
  return (
    <div className="link-set">
      {mode !== 'flight' && (
        <>
          <Out to={directions(p, from, mode)}>
            <Navigation />
            {t(from ? 'Google Maps route|Google 交通路線' : 'Google directions|Google 導航')}
          </Out>
          <Out to={appleMapsDirections(p, mode)} className="btn">
            <Compass />
            {t('Apple Maps|Apple 地圖')}
          </Out>
        </>
      )}
      <Out to={pinLink(p)} className="btn">
        <MapPin />
        {t('Google Maps|地圖位置')}
      </Out>
      {(url || p.url) && (
        <Out to={url || p.url} className="btn">
          <ExternalLink />
          {t(p.kind === 'animal' ? 'Check slots / Book|查即時空位／預約' : 'Official site|官方網站')}
        </Out>
      )}
    </div>
  )
}
function StopDetail({ s, bookDay }) {
  const {
    t,
    done,
    setDone,
    d: current,
    days,
    hearts,
    plan,
    setPlan,
    extras,
    setExtras,
    restoreStop,
    moveStop,
    deleteStop,
    close,
    open,
    notify,
  } = useTrip()
  const d = bookDay ?? current
  const dayList = days[d] || []
  const stopIdx = dayList.findIndex((item) => item.id === s.id)
  const k = d + '-' + s.id,
    p = places[s.place],
    from = places[s.from]
  const mode =
    s.icon === 'flight'
      ? 'flight'
      : s.via.startsWith('Taxi') || s.via.includes('shuttle')
        ? 'driving'
        : s.via.startsWith('Walk ·')
          ? 'walking'
          : 'transit'
  return (
    <>
      <div className="detail-title">
        <Art kind={s.icon} />
        <div>
          <strong>
            {dateLabel(d, t)} · {s.time} {s.zone === 'TPE' ? t('Taipei|台北') : s.zone}
          </strong>
          <h2>{t(s.title)}</h2>
          <Tag s={s} />
        </div>
      </div>
      <p>{t(s.summary)}</p>
      <p>{t(s.detail)}</p>
      {s.cafeStop && (
        <div className="options inline-plan">
          <div className="inline-plan-head">
            <Coffee size={16} />
            <strong>{t('Switch animal café|切換動物咖啡店')}</strong>
            <span>{t('Keeps your day order|保留當日行程次序')}</span>
          </div>
          {animalCafes.map((c) => {
            const active = s.place === c.id
            const [en, zhName] = c.title.split('|')
            return (
              <button
                key={c.id}
                aria-pressed={active}
                onClick={() => {
                  if (active) return
                  setPlan({ ...plan, cafe: c.id })
                  close()
                  notify(`Switched to ${en}|已切換為${zhName || en}`)
                }}
              >
                <div>
                  <b>{placeName(places[c.id], t)}</b>
                  <p>{t(c.note)}</p>
                </div>
                {active ? <CheckCircle2 /> : <ArrowLeftRight size={18} className="swap-icon" />}
              </button>
            )
          })}
        </div>
      )}
      {from && (() => {
        const genericVia = !s.via || /check live|即時路線/i.test(s.via)
        const adv = travelAdvice(from, p)
        return (
          <div className="leg">
            <b>
              {adv?.bestMode === 'walking' ? <Footprints size={18} /> : <TrainFront size={18} />}
              {genericVia && adv ? t(adv.headline) : t(s.via)}
            </b>
            <p>
              {placeName(from, t)} → {placeName(p, t)}
            </p>
            {adv && (
              <div className="travel-pills">
                {adv.walkText && (
                  <span>
                    <Footprints size={13} />
                    {t(adv.walkText)}
                  </span>
                )}
                {adv.altText && <span>{t(adv.altText)}</span>}
                <span>
                  <Route size={13} />
                  {distance(adv.d)}
                </span>
              </div>
            )}
          </div>
        )
      })()}
      <button className="place-link" onClick={() => open('place', { p })}>
        <MapPin />
        {placeName(p, t)}
        <ChevronRight />
      </button>
      <LinkSet p={p} from={from} mode={mode} url={s.url} />
      <NearbyPreview p={p} day={days[d]} hearts={hearts} t={t} open={open} />
      {s.icon !== 'flight' && (
        <button className="action wide" onClick={() => open('swap', { s, bookDay: d })}>
          <ArrowLeftRight />
          {t('Replace with another place|替換為其他地點')}
        </button>
      )}
      <button
        className="btn wide"
        onClick={() => {
          setDone({ ...done, [k]: !done[k] })
          close()
          notify(done[k] ? 'Marked incomplete|已取消完成' : 'Stop completed|已完成行程')
        }}
      >
        <CheckCircle2 />
        {t(done[k] ? 'Undo completion|取消完成' : 'Mark as done|標為完成')}
      </button>
      {s.swapped && (
        <button
          className="btn wide"
          onClick={() => {
            restoreStop(d, s.id)
            close()
          }}
        >
          <ArrowLeftRight />
          {t('Restore original stop|還原原本行程')}
        </button>
      )}
      {stopIdx >= 0 && (
        <div className="reorder-pair">
          <button
            type="button"
            className="btn"
            disabled={stopIdx <= 0}
            onClick={() => moveStop(d, s.id, -1)}
          >
            <ArrowUp size={16} />
            {t('Move earlier|移上一個')}
          </button>
          <button
            type="button"
            className="btn"
            disabled={stopIdx >= dayList.length - 1}
            onClick={() => moveStop(d, s.id, 1)}
          >
            <ArrowDown size={16} />
            {t('Move later|移下一個')}
          </button>
        </div>
      )}
      <button
        type="button"
        className="btn wide danger"
        onClick={() => {
          deleteStop(d, s)
          close()
        }}
      >
        <Trash2 />
        {t('Delete this stop|刪除此行程')}
      </button>
    </>
  )
}
function SwapStopModal({ s, bookDay }) {
  const { t, d: current, days, hearts, extras, setExtras, swapStop, open, close, notify } = useTrip()
  const dayIdx = bookDay ?? current
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [region, setRegion] = useState('all')
  const currentPlace = places[s.place]
  const refPoint = places[s.from]?.point || currentPlace?.point

  const regions = [
    ['all', 'All areas|全部地區'],
    ['ueno', 'Ueno|上野'],
    ['shinjuku', 'Shinjuku|新宿'],
    ['ikebukuro', 'Ikebukuro|池袋'],
    ['akiba', 'Akihabara|秋葉原'],
    ['shibuya', 'Shibuya / Harajuku|澀谷・原宿'],
    ['hakuba', 'Hakuba / Tsugaike|白馬・栂池'],
    ['matsumoto', 'Matsumoto|松本'],
  ]
  const matchRegion = (p, r) => {
    if (r === 'all') return true
    const a = (p.area || '').toLowerCase()
    if (r === 'ueno') return a.includes('ueno')
    if (r === 'shinjuku') return a.includes('shinjuku') || a.includes('yoyogi') || a.includes('takadanobaba')
    if (r === 'ikebukuro') return a.includes('ikebukuro') || a.includes('otsuka')
    if (r === 'akiba') return a.includes('akihabara') || a.includes('ochanomizu')
    if (r === 'shibuya')
      return (
        a.includes('shibuya') ||
        a.includes('harajuku') ||
        a.includes('omotesando') ||
        a.includes('aoyama') ||
        a.includes('ebisu') ||
        a.includes('daikanyama')
      )
    if (r === 'hakuba')
      return a.includes('hakuba') || a.includes('tsugaike') || a.includes('happo') || a.includes('echoland') || a.includes('wadano')
    if (r === 'matsumoto') return a.includes('matsumoto')
    return true
  }

  const q = query.trim().toLowerCase()
  const candidates = useMemo(() => {
    return allPlaces
      .filter((p) => {
        if (p.id === 4 || String(p.id) === String(s.place)) return false
        if (['tko', 'hkg', 'tpe', 'nrt', 'hnd'].includes(p.id)) return false
        if (kind !== 'all' && p.kind !== kind) return false
        if (!matchRegion(p, region)) return false
        if (!q) return true
        const hay = `${p.name} ${zhNames[p.id] || ''} ${p.area || ''} ${areaZh[p.area] || ''} ${p.info || ''}`.toLowerCase()
        return hay.includes(q)
      })
      .map((p) => ({
        p,
        dist: refPoint && p.point ? km(refPoint, p.point) : 9999,
        liked: hearts.includes(p.id),
      }))
      .sort((a, b) => {
        if (a.liked !== b.liked) return a.liked ? -1 : 1
        return a.dist - b.dist
      })
  }, [q, kind, region, s.place, refPoint, hearts])

  const applySwap = (chosen) => {
    if (s.custom) {
      setExtras((prev) => ({
        ...prev,
        [dayIdx]: (prev[dayIdx] || []).map((x) =>
          x.place === s.place && x.time === s.time ? { ...x, place: chosen.id } : x,
        ),
      }))
      notify(`Changed stop to ${chosen.name}|已將行程改為${zhNames[chosen.id] || chosen.name}`)
    } else {
      swapStop(dayIdx, s.id, chosen)
    }
    close()
  }

  return (
    <div className="swap-modal">
      <div className="swap-target">
        <span>
          {dateLabel(dayIdx, t)} · {s.time}
        </span>
        <strong>{t(s.title)}</strong>
        <small>{t('Pick any place across the whole trip — not limited to nearby.|可搜尋或揀選全旅程任何地點，唔限附近。')}</small>
      </div>
      <label className="search">
        <Search />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Search Ueno, Shinjuku, sushi, ramen…|搜尋上野、新宿、壽司、拉麵、LUMINE…')}
        />
      </label>
      <div className="chips swap-chips">
        {regions.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={'btn' + (region === id ? ' active' : '')}
            onClick={() => setRegion(id)}
          >
            {t(label)}
          </button>
        ))}
      </div>
      <div className="chips swap-chips">
        {[['all', 'All types|全部類別'], ...Object.entries(kindNames).filter(([k]) => k !== 'transit')].map(
          ([id, label]) => (
            <button
              key={id}
              type="button"
              className={'btn' + (kind === id ? ' active' : '')}
              onClick={() => setKind(id)}
            >
              {t(label)}
            </button>
          ),
        )}
      </div>
      <p className="fine">
        {t(`${candidates.length} places available|共 ${candidates.length} 個可選地點`)}
      </p>
      <div className="swap-list">
        {candidates.map(({ p, dist, liked }) => (
          <button key={p.id} type="button" className="swap-row" onClick={() => applySwap(p)}>
            <div>
              <strong>
                {liked && <Heart size={13} fill="currentColor" className="liked" />} {placeName(p, t)}
              </strong>
              <small>
                {placeArea(p, t)} · {t(kindNames[p.kind])}
                {dist < 500 ? ` · ${distance(dist)}` : ''}
              </small>
              <p>{t(p.info)}</p>
            </div>
            <span className="swap-pick-pill">{t('Pick|揀呢個')}</span>
          </button>
        ))}
        {!candidates.length && (
          <p className="notice">{t('No matching places. Try clearing filters or add a custom place.|搵唔到符合地點，試下清空篩選或新增自訂地點。')}</p>
        )}
      </div>
      <button type="button" className="btn wide" onClick={() => open('newplace')}>
        <Plus size={16} />
        {t('Add a brand-new place|新增自訂地點')}
      </button>
    </div>
  )
}
function Favorite({ p }) {
  const { hearts, setHearts, t } = useTrip(),
    liked = hearts.includes(p.id)
  return (
    <button
      className={'favorite ' + (liked ? 'liked' : '')}
      aria-pressed={liked}
      aria-label={t('Favorite |喜愛 ') + placeName(p, t)}
      onClick={() => setHearts(liked ? hearts.filter((i) => i !== p.id) : [...hearts, p.id])}
    >
      <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
    </button>
  )
}
const cafeNotes = {
  owl: [
    '20 · 11:00, 13:00',
    '21 · Full|21 · 已滿',
    'Cancellation · 5% until 24h before, then 100%.|取消 · 提前 24 小時收 5%，之後收全費。',
  ],
  asak: [
    '20 · Full|20 · 已滿',
    '21 · 11:00, 11:30, 12:00, 14:00, 14:30, 15:00, 16:30, 17:00',
    'Cancellation · 50% within 48h, 100% within 24h.|取消 · 48 小時內收 50%，24 小時內收全費。',
  ],
  cap: [
    '20 · 11:45, 12:30, 15:00, 15:45, 16:30, 17:15',
    '21 · 11:00, 12:30, 15:00, 15:45',
    'Free cancellation at least 24h ahead.|提前最少 24 小時可免費取消。',
  ],
  oshi: [
    '20 · 11:00, 11:45, 12:30, 15:45, 16:30, 17:15',
    '21 · 11:45, 12:30, 15:00, 15:45, 16:30, 17:15',
    'Free cancellation at least 24h ahead.|提前最少 24 小時可免費取消。',
  ],
}
function PlaceDetail({ p }) {
  const { t, d, days, hearts, open, goTo, swapStop, deleteCustomPlace, close, notify } = useTrip()
  const [base, setBase] = useState(d === 0 && p.point[0] > 30 ? 30 : homes[d])
  const [pickingSwap, setPickingSwap] = useState(false)
  const [swapDay, setSwapDay] = useState(d)
  const origin = places[base]
  const matches = days.flatMap((day, i) => day.filter((s) => s.place === p.id).map((s) => [i, s]))
  async function copyPlace() {
    try {
      await navigator.clipboard.writeText(p.query || p.name)
      notify('Place name copied|已複製地點名稱')
    } catch {
      notify('Copy failed|未能複製')
    }
  }
  return (
    <>
      <div className="row">
        <h2>{placeName(p, t)}</h2>
        <div className="place-head-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={copyPlace}
            aria-label={t('Copy place name|複製地點名稱')}
            title={t('Copy place name|複製地點名稱')}
          >
            <Copy size={17} />
          </button>
          <Favorite p={p} />
        </div>
      </div>
      <div className="facts">
        {p.rating && (
          <span>
            <Star />
            {p.rating.toFixed(1)}
          </span>
        )}
        {placeArea(p, t)} · {t(kindNames[p.kind])}
      </div>
      <p>{t(p.info)}</p>
      {cafeNotes[p.id] && (
        <details>
          <summary>{t('Earlier café slots for two|早前查到嘅兩位時段')}</summary>
          <div className="notice">
            {t(
              'Dec 15–16 notes. Confirm slots and cancellation terms with the café.|12 月 15–16 號紀錄。請再確認時段同取消條款。',
            )}
            {cafeNotes[p.id].map((line, i) => (
              <p key={i}>
                {i < 2 && t('Dec |12/ ')}
                {t(line)}
              </p>
            ))}
          </div>
        </details>
      )}
      {p.kind === 'food' && (
        <p className="notice">
          {t('Hung avoids beef. Ask about broth and sauces too.|Hung 唔食牛，湯底同醬汁都要問。')}
          <br />
          牛肉は食べられません。
        </p>
      )}
      {p.id === 'tori' && (
        <p className="fine">
          {t('Area only · choose a branch in Google Maps.|只標示地區，請喺地圖揀分店。')}
        </p>
      )}
      <div className="leg">
        <label>
          {t('From|由')}
          <select value={base} onChange={(e) => setBase(e.target.value)}>
            <option value="">{t('Current location|目前位置')}</option>
            {[
              ...new Set([
                ...dayPins(days[d]).map((x) => x.id),
                30,
                38,
                'sho',
                'sj',
                'mat',
                'hak',
                ...allPlaces.map((p) => p.id),
              ]),
            ].map((id) => (
              <option key={id} value={id}>
                {placeName(places[id], t)}
              </option>
            ))}
          </select>
        </label>
        {origin && (() => {
          const adv = travelAdvice(origin, p)
          if (!adv) return null
          return (
            <div className="travel-advice">
              <strong className="travel-headline">
                {adv.bestMode === 'walking' ? <Footprints size={17} /> : <TrainFront size={17} />}
                {t(adv.headline)}
              </strong>
              <div className="travel-pills">
                {adv.walkText && (
                  <span>
                    <Footprints size={13} />
                    {t(adv.walkText)}
                  </span>
                )}
                {adv.altText && <span>{t(adv.altText)}</span>}
                <span>
                  <Route size={13} />
                  {distance(adv.d)}
                </span>
              </div>
            </div>
          )
        })()}
      </div>
      <LinkSet
        p={p}
        from={origin}
        mode={origin ? travelAdvice(origin, p)?.bestMode || 'transit' : 'transit'}
      />
      <NearbyPreview p={p} day={days[d]} hearts={hearts} t={t} open={open} />
      {matches.map(([i, s]) => (
        <button className="place-link" key={i + s.id} onClick={() => goTo(i, true)}>
          <CalendarDays />
          {dateLabel(i, t)} · {s.time}
          <ChevronRight />
        </button>
      ))}
      {p.id !== 4 && (
        <>
          <button className="btn wide" onClick={() => open('add', { p })}>
            <CalendarPlus />
            {t('Add to itinerary|加入行程')}
          </button>
          <button className="btn wide" onClick={() => setPickingSwap((v) => !v)}>
            <ArrowLeftRight />
            {t('Replace an itinerary stop|替換某個行程地點')}
          </button>
          {pickingSwap && (
            <div className="swap-inline-box">
              <label>
                {t('Choose day|選擇日期')}
                <select value={swapDay} onChange={(e) => setSwapDay(Number(e.target.value))}>
                  {days.map((_, idx) => (
                    <option key={idx} value={idx}>
                      {dateLabel(idx, t)} · {t(titles[idx])}
                    </option>
                  ))}
                </select>
              </label>
              <div className="swap-inline-stops">
                {days[swapDay]
                  .filter((st) => st.icon !== 'flight' && !st.custom && String(st.place) !== String(p.id))
                  .map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className="swap-inline-btn"
                      onClick={() => {
                        swapStop(swapDay, st.id, p)
                        close()
                      }}
                    >
                      <span>{st.time}</span>
                      <b>{t(st.title)}</b>
                      <small>{t('Replace|替換')}</small>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
      {p.customPlace && (
        <button
          className="btn wide danger"
          onClick={() => {
            deleteCustomPlace(p.id)
            close()
          }}
        >
          <Trash2 />
          {t('Delete custom place|刪除自訂地點')}
        </button>
      )}
    </>
  )
}
const AREA_CENTERS = [
  ['上野', 'Ueno', [35.7115, 139.7765]],
  ['新宿', 'Shinjuku', [35.6909, 139.7006]],
  ['池袋', 'Ikebukuro', [35.7295, 139.7109]],
  ['秋葉原', 'Akihabara', [35.6984, 139.7731]],
  ['澀谷', 'Shibuya', [35.6595, 139.7004]],
  ['原宿・表參道', 'Harajuku', [35.6702, 139.7027]],
  ['銀座・東京站', 'Ginza', [35.6721, 139.7671]],
  ['白馬・栂池', 'Hakuba', [36.746, 137.868]],
  ['松本', 'Matsumoto', [36.2308, 137.9643]],
]

function NewPlace() {
  const { t, addCustomPlace, close, notify } = useTrip()
  const [rawLink, setRawLink] = useState('')
  const [name, setName] = useState('')
  const [area, setArea] = useState('新宿')
  const [kind, setKind] = useState('food')
  const [info, setInfo] = useState('')
  const [foundPoint, setFoundPoint] = useState(null)
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const parsed = useMemo(() => parseGoogleMapsInput(rawLink), [rawLink])

  const fallbackCenter = useMemo(() => {
    const a = (area || '').toLowerCase()
    const hit = AREA_CENTERS.find(([zh, en]) => a.includes(zh.toLowerCase()) || a.includes(en.toLowerCase()))
    return hit ? hit[2] : [35.6895, 139.6917]
  }, [area])

  const effectivePoint = parsed.point || foundPoint || (name.trim() ? fallbackCenter : null)
  const isApprox = !parsed.point && !foundPoint

  function handleLinkChange(val) {
    setRawLink(val)
    setFoundPoint(null)
    setSearchResults([])
    const next = parseGoogleMapsInput(val)
    if (next.name && !name.trim()) setName(next.name)
  }

  async function lookupCoords() {
    const q = `${name.trim()} ${area.trim() || 'Tokyo'}`.trim()
    if (!q) return
    setSearching(true)
    setSearchResults([])
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=4&countrycodes=jp&q=${encodeURIComponent(q)}`,
        { headers: { Accept: 'application/json' } },
      )
      const list = await res.json()
      if (Array.isArray(list) && list.length) {
        setSearchResults(list)
        const top = list[0]
        setFoundPoint([Number(top.lat), Number(top.lon)])
        notify('Coordinates found|已自動搵到座標')
      } else {
        notify('Not found — using area pin & your Maps link|未搵到精準座標，會用地區座標＋你條 Google Maps 連結儲存')
      }
    } catch {
      notify('Offline — using area pin & your Maps link|離線中，會用地區座標＋你條 Google Maps 連結儲存')
    } finally {
      setSearching(false)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!effectivePoint || !name.trim()) return
        const trimmedUrl = rawLink.trim()
        const isHttp = /^https?:\/\//i.test(trimmedUrl)
        const isMaps = isHttp && /google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(trimmedUrl)
        addCustomPlace({
          name: name.trim(),
          area: area.trim() || '東京',
          kind,
          point: effectivePoint,
          query: `${name.trim()} ${area.trim() || 'Tokyo'}`.trim(),
          info: info.trim() || 'Custom saved place.|自訂新增地點。',
          url: isHttp && !isMaps ? trimmedUrl : undefined,
          mapsUrl: isMaps ? trimmedUrl : undefined,
        })
        close()
      }}
    >
      <label>
        {t('Google Maps link or coordinates (optional)|Google Maps 連結或座標（支援 maps.app.goo.gl 短連結，亦可留空）')}
        <input
          value={rawLink}
          onChange={(e) => handleLinkChange(e.target.value)}
          placeholder={t(
            'Paste maps.app.goo.gl link, full URL, or coordinates|直接貼上 iPhone Google Maps 分享短連結或座標',
          )}
        />
      </label>
      {parsed.point || foundPoint ? (
        <p className="coord-ok">
          <Check size={15} />
          {t('Exact coordinates ready:|已取得精準座標：')}{' '}
          {(parsed.point || foundPoint)[0].toFixed(5)}, {(parsed.point || foundPoint)[1].toFixed(5)}
        </p>
      ) : parsed.shortLink ? (
        <p className="coord-ok">
          <Check size={15} />
          {t(
            'Short Google Maps link accepted! Enter the place name & area below to save directly (your exact link will open in Google Maps).|已接受短連結！填返地點名稱同揀地區即可直接儲存（撳導航會直開你條 Google Maps 連結）。',
          )}
        </p>
      ) : (
        <p className="fine">
          {t(
            'Paste any iPhone Google Maps share link (maps.app.goo.gl) or just type the place name below.|直接貼上 iPhone Google Maps 分享短連結，或者淨係填地點名稱都儲得。',
          )}
        </p>
      )}
      <label>
        {t('Place name|地點名稱')}
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('e.g. Torobocchi Nishishinjuku|例如：とろぼっち 西新宿')}
        />
      </label>
      <label>
        {t('Area (quick pick or type)|地區（快揀或自行輸入）')}
        <input
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder={t('e.g. Shinjuku, Ueno, Hakuba|例如：新宿、上野、白馬')}
        />
      </label>
      <div className="chips swap-chips">
        {AREA_CENTERS.map(([zh, en]) => (
          <button
            key={en}
            type="button"
            className={'btn' + (area === zh ? ' active' : '')}
            onClick={() => setArea(zh)}
          >
            {t(`${en}|${zh}`)}
          </button>
        ))}
      </div>
      {!parsed.point && name.trim() && (
        <button type="button" className="btn wide" disabled={searching} onClick={lookupCoords}>
          <Search size={16} />
          {searching
            ? t('Searching coordinates…|搜尋座標中…')
            : t('Auto-find exact map pin (optional)|自動搜尋精準地圖座標（可選）')}
        </button>
      )}
      {searchResults.length > 1 && (
        <div className="swap-inline-stops">
          {searchResults.map((item) => (
            <button
              key={item.place_id}
              type="button"
              className="swap-inline-btn"
              onClick={() => setFoundPoint([Number(item.lat), Number(item.lon)])}
            >
              <b>{item.display_name.split(',').slice(0, 3).join(', ')}</b>
              <small>{t('Use|選用')}</small>
            </button>
          ))}
        </div>
      )}
      <label>
        {t('Category|類別')}
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          {Object.entries(kindNames).map(([k, label]) => (
            <option key={k} value={k}>
              {t(label)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('Notes (optional)|備註（可選）')}
        <textarea
          rows="3"
          value={info}
          onChange={(e) => setInfo(e.target.value)}
          placeholder={t('Opening hours, what to order…|營業時間、必點菜式…')}
        />
      </label>
      {isApprox && name.trim() && (
        <p className="fine">
          {t(
            'Will save with your area’s map pin and direct Google Maps link.|會用所選地區定位＋你條 Google Maps 連結儲存，隨時可導航同替換行程。',
          )}
        </p>
      )}
      <button disabled={!effectivePoint || !name.trim()} className="action">
        <Plus />
        {t('Save custom place|儲存自訂地點')}
      </button>
    </form>
  )
}
function Add({ p }) {
  const { t, d, days, extras, setExtras, goTo, notify } = useTrip()
  const [date, setDate] = useState(d),
    [pick, choose] = useState(p?.id || 5),
    [time, setTime] = useState('14:00')
  const target = places[pick]
  const used = days[date].some((s) => s.time === time)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (used || !time) return
        setExtras({ ...extras, [date]: [...(extras[date] || []), { time, place: target.id }] })
        goTo(date, true)
        notify('Added to your day|已加入行程')
      }}
    >
      <label>
        {t('Place|地點')}
        <select value={pick} onChange={(e) => choose(e.target.value)}>
          {allPlaces
            .filter((x) => x.id !== 4)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {placeName(x, t)} · {placeArea(x, t)}
              </option>
            ))}
        </select>
      </label>
      <label>
        {t('Day|日期')}
        <select value={date} onChange={(e) => setDate(+e.target.value)}>
          {locations.map((l, i) => (
            <option key={i} value={i}>
              {dateLabel(i, t)} · {t(l)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('Local time|當地時間')}
        <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
      </label>
      <p className="fine">
        {t('Times already planned|已有行程時間')} · {days[date].map((s) => s.time).join(' / ')}
      </p>
      <p className="notice">
        {used
          ? t('This time is in use. Pick another time.|時間已用，請另選。')
          : t(
              'Added as an idea only. Check travel times and reservations yourself.|只加入備選，請另查交通同訂位。',
            )}
      </p>
      <button disabled={used || !time} className="action">
        <Plus />
        {t('Add stop|加地點')}
      </button>
    </form>
  )
}
function Plans() {
  const { t, plan, setPlan, d, close } = useTrip()
  const [draft, edit] = useState(plan)
  return (
    <>
      <p className="fine">
        {t(
          'Changes update the itinerary on this device. Prices and availability are from Dec 14–16. Check again before booking.|更改會更新本機行程，價錢同空位係 14–16 號資料，訂之前要再查。',
        )}
      </p>
      {options[d].map((key) => (
        <div className="options" key={key}>
          <h3>{t(choices[key][0])}</h3>
          {[0, 1].map((i) => (
            <button
              key={i}
              aria-pressed={!!draft[key] === !!i}
              onClick={() => {
                const next = { ...draft, [key]: i }
                if (key === 'tokyo') delete next.cafe
                edit(next)
              }}
            >
              <div>
                <b>{t(choices[key][1 + i * 2])}</b>
                <p>{t(choices[key][2 + i * 2])}</p>
              </div>
              {!!draft[key] === !!i && <CheckCircle2 />}
            </button>
          ))}
        </div>
      ))}
      {d === 1 && (
        <div className="options">
          <h3>{t('Dec 20 · Animal café|12 月 20 日 · 動物咖啡店')}</h3>
          {animalCafes.map((c) => {
            const active = (draft.cafe || (draft.tokyo ? 'owl' : 'cap')) === c.id
            return (
              <button key={c.id} aria-pressed={active} onClick={() => edit({ ...draft, cafe: c.id })}>
                <div>
                  <b>{placeName(places[c.id], t)}</b>
                  <p>{t(c.note)}</p>
                </div>
                {active && <CheckCircle2 />}
              </button>
            )
          })}
        </div>
      )}
      {d < 3 && (
        <>
          <h3>{t('More café ideas|其他動物咖啡店')}</h3>
          <PlaceRows items={['asak', 'oshi', 'cap', 'owl'].map((id) => places[id])} />
        </>
      )}
      <button
        className="action sticky-save"
        onClick={() => {
          setPlan(draft)
          close()
        }}
      >
        <Check />
        {t('Apply plan|套用方案')}
      </button>
    </>
  )
}
function Share() {
  const { t, d, day, notes, plan, swaps, edits, extras, customPlaces, expenses } = useTrip()
  const [message, set] = useState('')
  const link = location.origin + location.pathname + '?day=' + (d + 1)
  const syncLink =
    location.origin +
    location.pathname +
    '?day=' +
    (d + 1) +
    '#sync=' +
    encodeTripSync({
      plan,
      swaps,
      ...(edits?.hidden || edits?.order ? { edits } : {}),
      extras,
      customPlaces,
      expenses,
    })
  const text = [
    dateLabel(d, t) + ' · ' + t(titles[d]),
    ...day.map(
      (s) =>
        s.time +
        ' ' +
        (s.zone === 'TPE' ? t('Taipei|台北') : s.zone) +
        ' · ' +
        t(s.title) +
        ' (' +
        t(statuses[s.status]) +
        ')\n' +
        t(s.summary) +
        (s.via ? '\n' + t(s.via) : '') +
        '\n' +
        pinLink(places[s.place]),
    ),
    notes[d],
  ]
    .filter(Boolean)
    .join('\n\n')
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value)
      set('Copied|已複製')
    } catch {
      set('Select and copy the text below|請手動選取同複製下方文字')
      const el = document.querySelector('dialog textarea')
      el.value = value
      el.select()
    }
  }
  return (
    <>
      <h2>{dateLabel(d, t)}</h2>
      <p>
        {t(
          'Send a text itinerary with map links. Anyone you send it to can read the plan without signing in.|分享文字行程同地圖連結，對方唔使登入都睇到。',
        )}
      </p>
      <div className="link-set">
        {navigator.share && (
          <button
            className="action"
            onClick={async () => {
              try {
                await navigator.share({ title: 'Japan Trip', text })
              } catch (err) {
                if (err.name !== 'AbortError') copy(text)
              }
            }}
          >
            <Send />
            {t('Share itinerary|分享行程')}
          </button>
        )}
        <button className="btn" onClick={() => copy(text)}>
          <Copy />
          {t('Copy plan|複製行程')}
        </button>
        <button hidden={location.protocol === 'file:'} className="btn" onClick={() => copy(syncLink)}>
          <RefreshCw />
          {t('Sync link for partner|複製同步連結（傳畀旅伴）')}
        </button>
        <button hidden={location.protocol === 'file:'} className="btn" onClick={() => copy(link)}>
          <Link2 />
          {t('Copy day link|複製當日連結')}
        </button>
      </div>
      <strong role="status">{t(message)}</strong>
      <textarea readOnly rows="8" value={text} />
      <p className="fine">
        {t(
          'Anyone with the link can open the full trip without signing in. Choices, favourites, notes and checks stay in this browser. Text shares reflect your current choices.|任何人有連結就可以睇完整行程，唔使登入。方案、喜愛、筆記同剔號只存喺本機瀏覽器，分享文字會用目前方案。',
        )}
      </p>
    </>
  )
}
const essentialItems = [
  [
    'Before leaving|出發前',
    'Install Ping’s eSIM and leave roaming off until Japan. Pack Hung’s SIM and APN sheet. Check the AEON HK offer registration. Remember the razor, nail clippers and cotton buds.|平裝好 eSIM，到日本先開漫遊。Hung 帶 SIM 同 APN 紙。查 AEON HK 優惠登記。記得剃鬚用品、指甲鉗、棉花棒。',
  ],
  [
    'Tickets & documents|票券同證件',
    'Keep the original ZIP on both phones. Folder 02 contains the two immigration QRs and four lift vouchers. Folder 01 holds booking confirmations. No document or confirmation number is stored on this site.|兩部機存低原本 ZIP。02 有兩人入境 QR 同四張雪票，01 有各項預訂確認。網站冇存文件或訂位編號。',
  ],
  [
    'Ordering together|一齊點餐',
    'Hung avoids beef. Show this to ask about beef and beef stock.|Hung 唔食牛，可以俾店員睇下面句子，確認牛肉同牛湯底。',
  ],
  [
    'Baggage|行李',
    'Outward · 23 kg checked + 7 kg cabin each. Return · 20 kg checked each, personal item only in the cabin.|去程每人 23 kg 寄艙加 7 kg 手提，回程每人寄艙 20 kg，機艙只包隨身物品。',
  ],
  [
    'When plans change|行程有變',
    'All three flights are registered for MSIG Easy Lounge. If a delay reaches 60 minutes, check the pass notification and policy. Reconfirm all train times and unbooked prices.|三班機已登記 MSIG Easy Lounge。延誤 60 分鐘查通知同條款。火車時間同未訂價錢要再確認。',
  ],
]
const quickSiteLinks = [
  ['Visit Japan Web', 'Immigration & tax-free QR|入境同退稅 QR', 'https://services.digital.go.jp/zh-cmn-hant/visit-japan-web/'],
  ['JR eki-net', 'Azusa 83 / 38 / 46 / 50', 'https://www.eki-net.com/en/jreast-train-reservation/Top/Index'],
  ['EVA Air|長榮航班動態', 'BR852 · BR196', 'https://www.evaair.com/zh-tw/managing-your-trip/flight-status/'],
  ['HK Express', 'UO623 check-in (Dec 25 23:55)|UO623 網上登機（25 號 23:55）', 'https://www.hkexpress.com/zh-hk/'],
  ['Keisei Skyliner|京成 Skyliner', 'Narita → Ueno|成田去上野時刻／購票', 'https://www.keisei.co.jp/keisei/tetudou/skyliner/tc/'],
  ['Tsugaike Snow|栂池雪況纜車', 'Lift & snow report|每日查雪況同纜車開放', 'https://www.tsugaike.gr.jp/winter'],
  ['Evergreen Ski|Evergreen 滑雪課', 'Dec 23–24 lessons|23–24 號上堂資料', 'https://www.evergreen-skischool.com/tsugaike/'],
  ['Christmas Market|東京聖誕市集', 'Shiba Park · Dec 21|芝公園門票同活動', 'https://tokyochristmas.net/'],
  ['CAPPINESS', 'Capybara café booking|水豚咖啡店預約', 'https://cappiness.jp/reservation'],
  ['Akiba Fukurou|秋葉原貓頭鷹', 'Owl café booking|貓頭鷹咖啡店預約', 'https://akiba2960.com/'],
]
const emergencyNumbers = [
  ['Police|日本報警', '110', 'tel:110'],
  ['Ambulance / Fire|救護車／火警', '119', 'tel:119'],
  ['JNTO 24H (ZH/EN)|日本遊客 24H 熱線', '050-3816-2787', 'tel:05038162787'],
  ['HK ImmD 24H|香港入境處 24H', '+852 1868', 'tel:+8521868'],
]
function Essentials() {
  const { t, changeTab } = useTrip()
  return (
    <>
      <h2>Ping & Hung</h2>
      <p>
        {t(
          'Dec 19–27, 2026 · Land in Hong Kong on Dec 28 at 04:15.|2026 年 12 月 19–27 日，28 號 04:15 返抵香港。',
        )}
      </p>
      <section className="essential quick-links-sec">
        <h3>{t('Trip official websites|旅程常用官網（一鍵直達）')}</h3>
        <div className="quick-site-grid">
          {quickSiteLinks.map(([name, sub, url]) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="quick-site-card">
              <div>
                <b>{t(name)}</b>
                <small>{t(sub)}</small>
              </div>
              <ExternalLink size={15} />
            </a>
          ))}
        </div>
      </section>
      <section className="essential">
        <h3>{t('Emergency numbers|緊急求助電話（一鍵撥打）')}</h3>
        <div className="sos-call-grid">
          {emergencyNumbers.map(([label, num, href]) => (
            <a key={num} href={href} className="sos-call-card">
              <PhoneCall size={15} />
              <div>
                <small>{t(label)}</small>
                <strong>{num}</strong>
              </div>
            </a>
          ))}
        </div>
      </section>
      {essentialItems.map(([a, b], i) => (
        <section className="essential" key={a}>
          <h3>{t(a)}</h3>
          <p>{t(b)}</p>
          {i === 2 && (
            <div className="notice">牛肉は食べられません。牛肉や牛だしが入っていない料理はありますか？</div>
          )}
        </section>
      ))}
      <button className="action" onClick={() => changeTab(3)}>
        <Luggage />
        {t('Packing list|行李清單')}
      </button>
    </>
  )
}
function PlaceRows({ items, origin, selectedId, onRouteSelect }) {
  const { t, open } = useTrip()
  return (
    <div className="place-list">
      {items.map((p) => {
        const d = origin ? km(p.point, origin) : null
        const est = d != null && d > 0.01 ? estimateTravel(d) : null
        const active = selectedId != null && String(selectedId) === String(p.id)
        return (
          <div
            key={p.id}
            className={'place-item' + (active ? ' selected' : '') + (p.kind === 'animal' && p.url ? ' has-book' : '')}
          >
            <button onClick={() => open('place', { p })}>
              <Art kind={p.kind} />
              <div>
                <b>{placeName(p, t)}</b>
                <small>
                  {placeArea(p, t)} · {t(kindNames[p.kind])}
                </small>
                <div className="facts">
                  {p.rating && (
                    <span>
                      <Star />
                      {p.rating.toFixed(1)}
                    </span>
                  )}
                  {d != null && (
                    <span>
                      <Route />
                      {d <= 0.01 ? t('Center|起點') : distance(d)}
                    </span>
                  )}
                  {est && est.local && <span className="est-pill">{t(est.label)}</span>}
                  {[4, 12, 32].includes(p.id) && (
                    <span className="warning">{t(p.id === 4 ? 'Excluded|已排除' : 'Check menu|先問餐牌')}</span>
                  )}
                  {p.kind === 'animal' && (
                    <span className={'animal-policy' + (['mocha_sj', 'mocha_akiba', 'owlpark', 'harry_hara'].includes(p.id) ? ' walkin' : '')}>
                      {t(
                        ['mocha_sj', 'mocha_akiba'].includes(p.id)
                          ? 'Walk-in OK|免預約 Walk-in'
                          : p.id === 'mameshiba_hara'
                            ? 'On-site tickets|現場買飛'
                            : ['owlpark', 'harry_hara', 'owlvillage'].includes(p.id)
                              ? 'Book / Walk-in|可預約或即場'
                              : 'Reservation|需網上預約',
                      )}
                    </span>
                  )}
                </div>
              </div>
            </button>
            <div className="place-row-actions">
              {onRouteSelect && d > 0.01 && (
                <button
                  className={'icon-btn row-route' + (active ? ' active' : '')}
                  aria-label={t('See route on map|喺地圖睇路線') + ' ' + placeName(p, t)}
                  title={t('See route on map|喺地圖睇路線')}
                  onClick={() => onRouteSelect(p)}
                >
                  <Compass size={18} />
                </button>
              )}
              <Favorite p={p} />
            </div>
            {p.kind === 'animal' && p.url && (
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="row-book"
                title={t('Check live availability / book|查即時空位／預約')}
              >
                <ExternalLink size={14} />
                <span>
                  {t(
                    ['mocha_sj', 'mocha_akiba', 'mameshiba_hara'].includes(p.id)
                      ? 'Official site|查看官網資訊'
                      : 'Check live slots / Book|查即時空位／預約',
                  )}
                </span>
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}
function Explore() {
  const { t, d, day, hearts, open } = useTrip()
  const [q, query] = useState(''),
    [kind, filter] = useState('all'),
    [base, choose] = useState(d === 0 ? 30 : homes[d]),
    [position, setPos] = useState(),
    [notice, setNotice] = useState(''),
    [savedOnly, setSaved] = useState(false),
    [selectedId, setSelected] = useState(null),
    [routeInfo, setRouteInfo] = useState(null)
  const anchorObj =
    base === 'here' && position
      ? { id: 'here', name: t('My location|我的位置'), point: position }
      : places[base] || places[30]
  const origin = anchorObj.point
  const plannedIds = useMemo(() => dayPins(day).map((x) => x.id), [day])
  const items = allPlaces
    .filter(
      (p) =>
        (!savedOnly || p.cid) &&
        (kind === 'all' || (kind === 'liked' ? hearts.includes(p.id) : p.kind === kind)) &&
        (
          p.name +
          ' ' +
          (zhNames[p.id] || '') +
          ' ' +
          p.area +
          ' ' +
          (areaZh[p.area] || '') +
          ' ' +
          p.info +
          ' ' +
          p.query
        )
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => km(a.point, origin) - km(b.point, origin))
  const candidates = items.filter((p) => p.id !== anchorObj.id)
  const selectedTarget =
    (selectedId != null && candidates.find((p) => String(p.id) === String(selectedId))) || candidates[0] || null
  const targetDist = selectedTarget ? km(origin, selectedTarget.point) : 0
  const targetEst = selectedTarget ? estimateTravel(targetDist) : null
  function locate() {
    if (!navigator.geolocation) return setNotice('Location unavailable|未能定位')
    setNotice('Locating…|定位中…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPos([coords.latitude, coords.longitude])
        choose('here')
        setSelected(null)
        setNotice('')
      },
      () => setNotice('Could not locate you. Choose a starting point instead.|未能定位，請揀起點。'),
      { timeout: 10000 },
    )
  }
  function handleRouteSelect(p) {
    if (window.innerWidth <= 930) {
      open('nearby', { p: anchorObj.id === 'here' ? null : anchorObj, target: p, kind })
    } else {
      setSelected(p.id)
    }
  }
  return (
    <section className="sub">
      <div className="row">
        <h1>{t('Explore places|探索地點')}</h1>
        <button className="btn" onClick={() => open('newplace')}>
          <Plus />
          {t('Add place|新增地點')}
        </button>
      </div>
      <div className="filters">
        <label className="search">
          <Search />
          <input
            placeholder={t('Search places, areas, food…|搜尋地點、地區、美食…')}
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </label>
        <label className="base">
          {t('Near|起點')}
          <AnchorSelect
            value={base}
            onChange={(val) => {
              choose(val)
              setSelected(null)
            }}
            day={day}
            hearts={hearts}
            t={t}
            position={position}
          />
        </label>
        <button className="btn" onClick={locate}>
          <LocateFixed />
          {t('Near me|附近')}
        </button>
      </div>
      {notice && <p role="status">{t(notice)}</p>}
      <div className="chips">
        {Object.entries({ all: 'All|全部', liked: 'Favorites|喜愛', ...kindNames }).map(([k, name]) => (
          <button key={k} className="btn" aria-pressed={k === kind} onClick={() => filter(k)}>
            {k === 'liked' && <Heart />}
            {t(name)}
          </button>
        ))}
      </div>
      <div className="row">
        <label className="original">
          <input type="checkbox" checked={savedOnly} onChange={(e) => setSaved(e.target.checked)} />
          {t('Original 40 only|只睇原本 40 個')}
        </label>
        <button
          disabled={!items.length}
          className="btn mobile"
          onClick={() =>
            open('nearby', {
              p: anchorObj.id === 'here' ? null : anchorObj,
              target: selectedTarget,
              kind,
            })
          }
        >
          <Compass />
          {t('Nearby map|附近地圖')}
        </button>
      </div>
      <p className="fine">
        {items.length}{' '}
        {t(
          'places · Nearest first from your chosen center. Tap the compass icon or map pin to preview routes.|個地點 · 以起點由近到遠排序。撳指南針或地圖標記即時睇路線。',
        )}
      </p>
      {items.length ? (
        <div className="itinerary">
          <PlaceRows
            items={items}
            origin={origin}
            selectedId={selectedTarget?.id}
            onRouteSelect={handleRouteSelect}
          />
          <aside className="desktop">
            <TravelMap
              t={t}
              pins={candidates}
              anchor={anchorObj}
              target={selectedTarget}
              plannedIds={plannedIds}
              hearts={hearts}
              explore
              onPin={(p) => setSelected(p.id)}
              onRoute={setRouteInfo}
              expand={() =>
                open('nearby', {
                  p: anchorObj.id === 'here' ? null : anchorObj,
                  target: selectedTarget,
                  kind,
                })
              }
            />
            {selectedTarget && targetEst && (
              <div className="explore-route-card">
                <div className="route-card-top">
                  <div className="route-endpoints">
                    <small className="route-from">{placeName(anchorObj, t)} →</small>
                    <h4>{placeName(selectedTarget, t)}</h4>
                  </div>
                  <div className="route-metric">
                    <strong>
                      {routeInfo?.exact
                        ? distance(routeInfo.meters / 1000)
                        : distance(targetDist)}
                    </strong>
                    <span>
                      {routeInfo?.exact
                        ? t(`Walk ~${routeInfo.minutes} min|實路步約 ${routeInfo.minutes} 分鐘`)
                        : t(targetEst.label)}
                    </span>
                  </div>
                </div>
                <div className="route-actions compact">
                  <a
                    href={directions(selectedTarget, anchorObj, targetEst.preferWalk ? 'walking' : 'transit')}
                    target="_blank"
                    rel="noreferrer"
                    className="action"
                  >
                    {targetEst.preferWalk ? <Footprints size={16} /> : <TrainFront size={16} />}
                    {t(targetEst.preferWalk ? 'Walk|步行導航' : 'Transit|鐵路導航')}
                  </a>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      choose(String(selectedTarget.id))
                      setSelected(null)
                    }}
                  >
                    <Crosshair size={16} />
                    {t('Center|設起點')}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => open('place', { p: selectedTarget })}
                  >
                    <Info size={16} />
                    {t('Details|詳情')}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <button
          className="btn"
          onClick={() => {
            query('')
            filter('all')
            setSaved(false)
          }}
        >
          {t('No results · Clear filters|冇結果 · 清除篩選')}
        </button>
      )}
    </section>
  )
}
function Bookings() {
  const { t, days, open } = useTrip()
  const [status, filter] = useState('booked')
  return (
    <section className="sub">
      <div className="row">
        <h1>{t('Bookings|預訂')}</h1>
        <button className="btn" onClick={() => open('travel')}>
          <Info />
          {t('Essentials|旅遊資料')}
        </button>
      </div>
      <p>
        {t(
          'Keep the original tickets and QR codes in your ZIP on both phones.|兩部手機記得離線儲存原本 ZIP 內嘅票券同 QR。',
        )}
      </p>
      <div className="chips">
        {['booked', 'open'].map((k) => {
          const count = days.reduce(
            (sum, list) => sum + list.filter((s) => s.status === k && !(s.place === 'ski' && s.time === '09:30')).length,
            0,
          )
          return (
            <button className="btn" key={k} aria-pressed={status === k} onClick={() => filter(k)}>
              {t(statuses[k])} ({count})
            </button>
          )
        })}
      </div>
      <div className="booking-grid">
        {days.flatMap((list, i) =>
          list
            .filter((s) => s.status === status && !(s.place === 'ski' && s.time === '09:30'))
            .map((s) => (
              <button key={i + s.id} onClick={() => open('stop', { s, bookDay: i })}>
                <Art kind={s.icon} />
                <div>
                  <small>
                    {dateLabel(i, t)} · {s.time}
                  </small>
                  <h3>{t(s.title)}</h3>
                  <p>{t(s.summary)}</p>
                  {s.place === 'ski' && (
                    <small>{t('Meet 09:30 · Check in by 09:55|09:30 集合，09:55 前報到')}</small>
                  )}
                </div>
                <ChevronRight />
              </button>
            )),
        )}
      </div>
      <p className="fine">
        {t(
          'Only the selected plan is listed. Other options are in Plans on days 2, 3, 7 and 9.|只顯示已選方案，其他選擇可喺第 2、3、7、9 日嘅方案搵到。',
        )}
      </p>
    </section>
  )
}
createRoot(document.getElementById('root')).render(<App />)
