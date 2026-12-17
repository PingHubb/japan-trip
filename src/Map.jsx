import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, Plus, LocateFixed, Map as MapIcon, Plane, Route } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import land from './asia.json'
import { places, km, distance } from './places'

const ink = '#14314d',
  red = '#e84b38'
const label = (html, type = 'geo-label', size = 0) =>
  L.divIcon({ html, className: type, iconSize: [size, size] })
const cities = [
  ['CHINA', 30.3, 113.6],
  ['JAPAN', 37.5, 137.2],
  ['SOUTH KOREA', 36.3, 127.8],
  ['Shanghai', 31.23, 121.47],
  ['East China Sea', 26.4, 132.4],
]
const cityName = { hkg: 'Hong Kong|香港', nrt: 'Tokyo|東京', tpe: 'Taipei|台北', hnd: 'Tokyo|東京' }
function arc([a, b], [c, d]) {
  const len = Math.hypot(d - b, c - a)
  return Array.from({ length: 61 }, (_, i) => {
    const u = i / 60,
      h = Math.sin(u * Math.PI) * len * 0.115
    return [a + (c - a) * u + (h * (d - b)) / len, b + (d - b) * u - (h * (c - a)) / len]
  })
}
export function dayPins(day) {
  return [...new Set(day.flatMap((s) => [s.from, s.place]).filter(Boolean))].map((id) => places[id])
}

export function TravelMap({
  t,
  pins,
  segments,
  onPin,
  expand,
  flight = false,
  full = false,
  explore = false,
}) {
  const div = useRef(),
    map = useRef(),
    fit = useRef(),
    select = useRef()
  const [failed, setFailed] = useState(false)
  select.current = onPin
  const pinKey = pins.map((p) => p.id).join(',')
  useEffect(() => {
    const m = (map.current = L.map(div.current, {
      zoomControl: false,
      attributionControl: false,
      zoomSnap: 0.1,
      zoomDelta: 0.8,
      scrollWheelZoom: full,
      preferCanvas: true,
      minZoom: flight ? 2.8 : 4,
      maxZoom: flight ? 7 : 18,
    }))
    const pts = pins.map((p) => p.point)
    setFailed(false)
    if (flight) {
      m.setMaxBounds([
        [0, 78],
        [63, 178],
      ])
      L.polygon(land, {
        weight: 0.85,
        color: '#b6cbbf',
        fillColor: '#f6f5e6',
        fillOpacity: 1,
        interactive: false,
        smoothFactor: 0.5,
      }).addTo(m)
      cities.forEach(([name, lat, lng]) =>
        L.marker([lat, lng], {
          icon: label(
            '<span>' + name + '</span>',
            name.includes('Sea')
              ? 'geo-label sea'
              : name === name.toUpperCase()
                ? 'geo-label'
                : 'geo-label city',
          ),
          keyboard: false,
          interactive: false,
        }).addTo(m),
      )
      for (let i = 1; i < pts.length; i++) {
        const path = arc(pts[i - 1], pts[i])
        L.polyline(path, { color: red, weight: 3, dashArray: '6 7', interactive: false }).addTo(m)
        if (i === pts.length - 1) {
          const angle =
            45 - (Math.atan2(path[31][0] - path[29][0], path[31][1] - path[29][1]) * 180) / Math.PI
          const icon =
            '<svg style="transform:rotate(' +
            angle +
            'deg)" viewBox="0 0 24 24"><path fill="' +
            ink +
            '" d="M21 3c-1-1-2.7-.4-4 1l-4.4 4.7L3 6l-2 2 8.5 4.7L6 17l-3-.3-1.6 1.6L5.6 20l1.9 4L9 22.5 8.8 19l4.3-3.5L18 24l2-2-3-9.8 4.5-4.5C23 6 23 4 21 3Z"/></svg>'
          L.marker(path[30], {
            icon: label(icon, 'map-jet', 30),
            interactive: false,
            keyboard: false,
            zIndexOffset: 250,
          }).addTo(m)
        }
      }
    } else {
      L.control.attribution({ prefix: false }).addTo(m)
      let loaded = 0
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      })
        .on('tileload', () => {
          loaded++
          setFailed(false)
        })
        .on('tileerror', () => {
          if (!loaded) setFailed(true)
        })
        .addTo(m)
      if (!explore)
        L.polyline(segments || pts, { color: red, weight: 3, dashArray: '5 7', interactive: false }).addTo(m)
    }
    pins.forEach((p, i) => {
      const name = flight ? t(cityName[p.id]) : p.name
      const marker = L.marker(p.point, {
        icon: label(
          flight ? '<b></b><span>' + name + '</span>' : '<b>' + (i + 1) + '</b>',
          flight ? 'air-pin ' + p.id : 'num-pin',
          flight ? 18 : 30,
        ),
        title: name,
        alt: name,
        riseOnHover: true,
        zIndexOffset: 400,
      }).addTo(m)
      marker.on('add', () => marker.getElement().setAttribute('aria-label', name))
      if (!flight) marker.bindTooltip(name, { direction: 'top', offset: [0, -13] })
      marker.on('click', () => select.current(p))
    })
    fit.current = () => {
      if (pts.length)
        m.fitBounds(pts, {
          paddingTopLeft: flight ? [54, 62] : [39, 62],
          paddingBottomRight: flight ? [57, 55] : [60, 52],
          maxZoom: flight ? 5.6 : 16,
          animate: false,
        })
    }
    fit.current()
    const ro = new ResizeObserver(() => {
      m.invalidateSize()
      fit.current()
    })
    ro.observe(div.current)
    return () => {
      ro.disconnect()
      m.remove()
    }
  }, [pinKey, JSON.stringify(segments), flight, full, explore, t('en|zh')])
  const total = pins.slice(1).reduce((acc, p, i) => acc + km(pins[i].point, p.point), 0)
  return (
    <div className={'map-shell ' + (flight ? 'flight ' : '') + (full ? 'full' : '')}>
      <div className="canvas" ref={div} aria-label={t('Interactive map|互動地圖')} />
      <div className="map-title">
        <MapIcon size={17} />
        {t(explore ? 'Places map|地點地圖' : flight ? 'Flight route|航班路線' : 'Day route|當日路線')}
      </div>
      {expand && (
        <button className="expand" onClick={expand} aria-label={t('Expand map|放大地圖')}>
          <Maximize2 size={18} />
        </button>
      )}
      <div className="map-buttons">
        <button onClick={() => fit.current()} aria-label={t('Fit all pins|顯示全部地點')}>
          <LocateFixed />
        </button>
        <button onClick={() => map.current.zoomIn()} aria-label={t('Zoom in|放大')}>
          <Plus />
        </button>
        <button onClick={() => map.current.zoomOut()} aria-label={t('Zoom out|縮小')}>
          <Minus />
        </button>
      </div>
      {failed && <small className="offline">{t('Offline · pins only|離線 · 只顯示座標')}</small>}
      {flight && (
        <div className="map-meta">
          <Plane size={16} />
          {distance(total)} · {pins.length === 3 ? '4h 45m' : '5h 20m'}
        </div>
      )}
      {!flight && !full && !explore && (
        <div className="map-meta">
          <Route size={16} />
          {pins.length} {t('locations|個地點')}
        </div>
      )}
    </div>
  )
}
