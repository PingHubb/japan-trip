import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, Plus, LocateFixed, Map as MapIcon, Plane, Route } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import land from './asia.json'
import { places, km, distance, shortDistance, kindColors, estimateTravel } from './places'

const ink = '#14314d',
  red = '#e84b38'
const routeCache = new Map()
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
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
  if (!len) return [[a, b]]
  return Array.from({ length: 61 }, (_, i) => {
    const u = i / 60,
      h = Math.sin(u * Math.PI) * len * 0.115
    return [a + (c - a) * u + (h * (d - b)) / len, b + (d - b) * u - (h * (c - a)) / len]
  })
}
function ringRadii(radiusKm, anchor, pins) {
  if (radiusKm === 1) return [500, 1000]
  if (radiusKm === 3) return [500, 1500, 3000]
  if (radiusKm === 8) return [1000, 3000, 8000]
  const nearest = pins
    .filter((p) => p.id !== anchor.id)
    .map((p) => km(anchor.point, p.point))
    .sort((a, b) => a - b)[0]
  if (!Number.isFinite(nearest) || nearest > 25) return []
  return nearest <= 4 ? [1000, 3000, 8000] : [5000, 15000]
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
  anchor = null,
  target = null,
  radiusKm = 0,
  plannedIds = [],
  hearts = [],
  onRoute,
  title,
}) {
  const div = useRef(),
    map = useRef(),
    baseLayer = useRef(),
    pinsLayer = useRef(),
    routeLayer = useRef(),
    fit = useRef(),
    select = useRef(),
    routeCb = useRef()
  const [failed, setFailed] = useState(false)
  select.current = onPin
  routeCb.current = onRoute
  const lang = t('en|zh')
  const pinKey = pins.map((p) => p.id).join(',')
  const anchorKey = anchor ? anchor.id + ':' + anchor.point.join(',') : ''
  const targetKey = target ? target.id + ':' + target.point.join(',') : ''
  const plannedKey = plannedIds.join(',')
  const heartsKey = hearts.join(',')
  const segmentsKey = JSON.stringify(segments || null)

  // Initialize Leaflet map + static tile/land layer once per flight/full mode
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
    }
    baseLayer.current = L.layerGroup().addTo(m)
    pinsLayer.current = L.layerGroup().addTo(m)
    routeLayer.current = L.layerGroup().addTo(m)
    const ro = new ResizeObserver(() => {
      m.invalidateSize()
      fit.current?.()
    })
    ro.observe(div.current)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
    }
  }, [flight, full])

  // Render pins, rings, and day/flight segments
  useEffect(() => {
    const m = map.current
    if (!m || !baseLayer.current || !pinsLayer.current) return
    baseLayer.current.clearLayers()
    pinsLayer.current.clearLayers()
    const pts = pins.map((p) => p.point)
    const plannedSet = new Set(plannedIds)
    const heartSet = new Set(hearts)

    if (flight) {
      for (let i = 1; i < pts.length; i++) {
        const path = arc(pts[i - 1], pts[i])
        L.polyline(path, { color: red, weight: 3, dashArray: '6 7', interactive: false }).addTo(
          baseLayer.current,
        )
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
          }).addTo(baseLayer.current)
        }
      }
      pins.forEach((p) => {
        const name = t(cityName[p.id])
        const marker = L.marker(p.point, {
          icon: label('<b></b><span>' + esc(name) + '</span>', 'air-pin ' + p.id, 18),
          title: name,
          alt: name,
          riseOnHover: true,
          zIndexOffset: 400,
        }).addTo(pinsLayer.current)
        marker.on('add', () => marker.getElement()?.setAttribute('aria-label', name))
        marker.on('click', () => select.current?.(p))
      })
    } else if (anchor) {
      // Radar / Nearby mode with anchor + concentric distance rings + distance badges
      const rings = ringRadii(radiusKm, anchor, pins)
      rings.forEach((r) => {
        L.circle(anchor.point, {
          radius: r,
          color: '#2c5a80',
          weight: 1.2,
          opacity: 0.55,
          dashArray: '4 6',
          fillColor: '#3675a6',
          fillOpacity: 0.032,
          interactive: false,
        }).addTo(baseLayer.current)
        const northLat = anchor.point[0] + r / 111320
        L.marker([northLat, anchor.point[1]], {
          icon: label('<span>' + distance(r / 1000) + '</span>', 'ring-label', 0),
          interactive: false,
          keyboard: false,
          zIndexOffset: 100,
        }).addTo(baseLayer.current)
      })

      const candidates = pins.filter((p) => p.id !== anchor.id)
      const showBadgeCount = candidates.length <= 16 ? candidates.length : 10
      candidates.forEach((p, idx) => {
        const d = km(anchor.point, p.point)
        const active = target && target.id === p.id
        const color = active ? red : kindColors[p.kind] || '#2c64a0'
        const isHeart = heartSet.has(p.id)
        const isPlanned = plannedSet.has(p.id)
        const showDist = active || idx < showBadgeCount
        const badgeText = active
          ? esc(p.name) + ' · ' + shortDistance(d)
          : showDist
            ? shortDistance(d)
            : ''
        const html =
          '<b style="background:' +
          color +
          '">' +
          (isHeart ? '♥' : idx + 1) +
          '</b>' +
          (badgeText
            ? '<span class="pin-dist' + (active ? ' active' : '') + '">' + badgeText + '</span>'
            : '')
        const marker = L.marker(p.point, {
          icon: label(
            html,
            'radar-pin' + (active ? ' is-target' : '') + (isPlanned ? ' is-planned' : ''),
            active ? 32 : 26,
          ),
          title: p.name + ' · ' + distance(d),
          alt: p.name,
          riseOnHover: true,
          zIndexOffset: active ? 720 : 420 - idx,
        }).addTo(pinsLayer.current)
        marker.on('add', () => marker.getElement()?.setAttribute('aria-label', p.name + ' ' + distance(d)))
        if (!active) {
          marker.bindTooltip(esc(p.name) + ' · ' + distance(d), { direction: 'top', offset: [0, -14] })
        }
        marker.on('click', () => select.current?.(p))
      })

      const anchorMarker = L.marker(anchor.point, {
        icon: label(
          '<i></i><b></b><span>' + esc(anchor.name) + '</span>',
          'anchor-pin',
          22,
        ),
        title: anchor.name,
        alt: anchor.name,
        zIndexOffset: 850,
      }).addTo(pinsLayer.current)
      anchorMarker.on('add', () => anchorMarker.getElement()?.setAttribute('aria-label', anchor.name))
    } else {
      // Standard day route or classic explore map
      if (!explore) {
        L.polyline(segments || pts, { color: red, weight: 3, dashArray: '5 7', interactive: false }).addTo(
          baseLayer.current,
        )
      }
      pins.forEach((p, i) => {
        const marker = L.marker(p.point, {
          icon: label('<b>' + (i + 1) + '</b>', 'num-pin', 30),
          title: p.name,
          alt: p.name,
          riseOnHover: true,
          zIndexOffset: 400,
        }).addTo(pinsLayer.current)
        marker.on('add', () => marker.getElement()?.setAttribute('aria-label', p.name))
        marker.bindTooltip(p.name, { direction: 'top', offset: [0, -13] })
        marker.on('click', () => select.current?.(p))
      })
    }

    fit.current = () => {
      if (anchor) {
        const nearbyPts = pins
          .filter((p) => p.id !== anchor.id)
          .slice(0, radiusKm ? pins.length : 12)
          .map((p) => p.point)
        const fitPts = [anchor.point, ...nearbyPts]
        if (fitPts.length > 1) {
          m.fitBounds(fitPts, {
            paddingTopLeft: [46, 62],
            paddingBottomRight: [56, 54],
            maxZoom: 15.8,
            animate: false,
          })
        } else {
          m.setView(anchor.point, 15, { animate: false })
        }
        return
      }
      if (pts.length) {
        m.fitBounds(pts, {
          paddingTopLeft: flight ? [54, 62] : [39, 62],
          paddingBottomRight: flight ? [57, 55] : [60, 52],
          maxZoom: flight ? 5.6 : 16,
          animate: false,
        })
      }
    }
  }, [pinKey, segmentsKey, anchorKey, targetKey, radiusKm, plannedKey, heartsKey, flight, explore, lang])

  // Auto-fit only when the set of pins, anchor, radius, or mode changes (not on target click)
  useEffect(() => {
    fit.current?.()
  }, [pinKey, anchorKey, radiusKm, flight, full, explore])

  // Draw active anchor -> target route + optional live OSRM street path
  useEffect(() => {
    const m = map.current
    const layer = routeLayer.current
    if (!m || !layer) return
    layer.clearLayers()
    if (flight || !anchor || !target || anchor.id === target.id) {
      routeCb.current?.(null)
      return
    }
    const d = km(anchor.point, target.point)
    const est = estimateTravel(d)
    const renderLine = (coords, exact, meters, minutes) => {
      layer.clearLayers()
      if (exact) {
        L.polyline(coords, {
          color: '#ffffff',
          weight: 8,
          opacity: 0.92,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(layer)
        L.polyline(coords, {
          color: red,
          weight: 4.5,
          opacity: 0.96,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(layer)
      } else {
        L.polyline(coords, {
          color: '#ffffff',
          weight: 7,
          opacity: 0.85,
          interactive: false,
        }).addTo(layer)
        L.polyline(coords, {
          color: red,
          weight: 3.5,
          dashArray: '7 7',
          opacity: 0.95,
          interactive: false,
        }).addTo(layer)
      }
      if (d >= 0.25) {
        const mid = coords[Math.floor(coords.length / 2)]
        const text = exact
          ? distance(meters / 1000) + ' · ' + minutes + t(' min| 分鐘')
          : distance(d) + ' · ' + t(est.label)
        L.marker(mid, {
          icon: label('<span>' + esc(text) + '</span>', 'route-pill' + (exact ? ' exact' : ''), 0),
          interactive: false,
          keyboard: false,
          zIndexOffset: 780,
        }).addTo(layer)
      }
    }

    const schematic = arc(anchor.point, target.point)
    renderLine(schematic, false)

    // Ensure both anchor and target are comfortably in view
    const bounds = m.getBounds()
    if (!bounds.contains(target.point) || !bounds.contains(anchor.point)) {
      m.fitBounds([anchor.point, target.point], {
        paddingTopLeft: [58, 72],
        paddingBottomRight: [66, 62],
        maxZoom: 15.8,
        animate: true,
        duration: 0.35,
      })
    }

    const key =
      anchor.point.map((n) => n.toFixed(5)).join(',') +
      '->' +
      target.point.map((n) => n.toFixed(5)).join(',')

    if (routeCache.has(key)) {
      const cached = routeCache.get(key)
      renderLine(cached.coords, true, cached.meters, cached.minutes)
      routeCb.current?.({ ...est, km: d, meters: cached.meters, minutes: cached.minutes, exact: true, loading: false })
      return
    }

    if (!navigator.onLine || d <= 0.03 || d > 6) {
      routeCb.current?.({ ...est, km: d, exact: false, loading: false })
      return
    }

    routeCb.current?.({ ...est, km: d, exact: false, loading: true })
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 3200)
    const [aLat, aLng] = anchor.point
    const [bLat, bLng] = target.point
    fetch(
      `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${aLng},${aLat};${bLng},${bLat}?overview=full&geometries=geojson`,
      { signal: ctrl.signal },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const r = json?.code === 'Ok' ? json.routes?.[0] : null
        if (!r?.geometry?.coordinates?.length) {
          routeCb.current?.({ ...est, km: d, exact: false, loading: false })
          return
        }
        const coords = r.geometry.coordinates.map(([lng, lat]) => [lat, lng])
        const minutes = Math.max(1, Math.round(Math.max(r.duration / 60, (r.distance / 1000 / 5.5) * 60)))
        const entry = { coords, meters: r.distance, minutes }
        routeCache.set(key, entry)
        renderLine(coords, true, r.distance, minutes)
        routeCb.current?.({ ...est, km: d, meters: r.distance, minutes, exact: true, loading: false })
      })
      .catch(() => {
        if (!ctrl.signal.aborted) {
          routeCb.current?.({ ...est, km: d, exact: false, loading: false })
        } else {
          routeCb.current?.({ ...est, km: d, exact: false, loading: false })
        }
      })
      .finally(() => clearTimeout(timer))

    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [anchorKey, targetKey, flight, lang])

  const total = pins.slice(1).reduce((acc, p, i) => acc + km(pins[i].point, p.point), 0)
  return (
    <div className={'map-shell ' + (flight ? 'flight ' : '') + (full ? 'full' : '')}>
      <div className="canvas" ref={div} aria-label={t('Interactive map|互動地圖')} />
      <div className="map-title">
        <MapIcon size={17} />
        {t(
          title ||
            (anchor
              ? 'Nearby & routes|附近地點同路線'
              : explore
                ? 'Places map|地點地圖'
                : flight
                  ? 'Flight route|航班路線'
                  : 'Day route|當日路線'),
        )}
      </div>
      {expand && (
        <button className="expand" onClick={expand} aria-label={t('Expand map|放大地圖')}>
          <Maximize2 size={18} />
        </button>
      )}
      <div className="map-buttons">
        <button onClick={() => fit.current?.()} aria-label={t('Fit all pins|顯示全部地點')}>
          <LocateFixed />
        </button>
        <button onClick={() => map.current?.zoomIn()} aria-label={t('Zoom in|放大')}>
          <Plus />
        </button>
        <button onClick={() => map.current?.zoomOut()} aria-label={t('Zoom out|縮小')}>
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
      {!flight && !full && !explore && !anchor && (
        <div className="map-meta">
          <Route size={16} />
          {pins.length} {t('locations|個地點')}
        </div>
      )}
    </div>
  )
}
