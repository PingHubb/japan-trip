import { useEffect, useMemo, useState } from 'react'
import {
  CalendarPlus,
  ChevronRight,
  Compass,
  Crosshair,
  Footprints,
  Heart,
  Info,
  LocateFixed,
  Navigation,
  Star,
  TrainFront,
} from 'lucide-react'
import { TravelMap, dayPins } from './Map'
import {
  places,
  allPlaces,
  placeName,
  placeArea,
  kindNames,
  kindColors,
  km,
  distance,
  directions,
  nearbyPlaces,
  defaultRadiusFor,
} from './places'

export function AnchorSelect({ value, onChange, day, hearts, t, position }) {
  const todayPins = useMemo(() => dayPins(day || []), [day])
  const todayIds = new Set(todayPins.map((p) => p.id))
  const favPins = useMemo(
    () => hearts.map((id) => places[id]).filter((p) => p && !todayIds.has(p.id) && p.id !== 4),
    [hearts, todayPins],
  )
  const usedIds = new Set([...todayIds, ...favPins.map((p) => p.id)])
  const rest = useMemo(
    () => allPlaces.filter((p) => !usedIds.has(p.id) && p.id !== 4),
    [todayPins, favPins],
  )
  return (
    <select value={String(value)} onChange={(e) => onChange(e.target.value)}>
      {position && <option value="here">{t('My location|我的位置')}</option>}
      {todayPins.length > 0 && (
        <optgroup label={t("Today's stops|今日行程地點")}>
          {todayPins.map((p) => (
            <option key={'d-' + p.id} value={p.id}>
              {placeName(p, t)} · {placeArea(p, t)}
            </option>
          ))}
        </optgroup>
      )}
      {favPins.length > 0 && (
        <optgroup label={t('Favorites|喜愛地點')}>
          {favPins.map((p) => (
            <option key={'f-' + p.id} value={p.id}>
              ♥ {placeName(p, t)} · {placeArea(p, t)}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label={t('All list places|全部名單地點')}>
        {rest.map((p) => (
          <option key={'a-' + p.id} value={p.id}>
            {placeName(p, t)} · {placeArea(p, t)}
          </option>
        ))}
      </optgroup>
    </select>
  )
}

export function NearbyPreview({ p, day, hearts, t, open }) {
  const planned = useMemo(() => new Set(dayPins(day || []).map((x) => x.id)), [day])
  const near = useMemo(() => {
    const list = nearbyPlaces(p.point, { excludeId: p.id, maxKm: 25 })
    return list.slice(0, 4)
  }, [p.id])

  if (!near.length) return null

  return (
    <section className="nearby-preview">
      <div className="nearby-preview-head">
        <div>
          <h4>
            <Compass size={17} />
            {t('Nearby on your list|名單附近備選')}
          </h4>
          <small>
            {t(
              'Tap any spot to see distance & route on map|撳任何地點喺地圖睇距離同路線',
            )}
          </small>
        </div>
        <button className="btn nearby-open" onClick={() => open('nearby', { p })}>
          <Compass size={16} />
          {t('Nearby map|附近地圖')}
        </button>
      </div>
      <div className="nearby-mini-list">
        {near.map((item) => (
          <button
            key={item.id}
            className="nearby-mini-row"
            onClick={() => open('nearby', { p, target: item })}
          >
            <span
              className="kind-dot"
              style={{ background: kindColors[item.kind] || '#2c64a0' }}
              aria-hidden="true"
            />
            <div className="nearby-mini-info">
              <b>
                {placeName(item, t)}
                {hearts.includes(item.id) && <Heart className="mini-heart" size={13} fill="currentColor" />}
                {planned.has(item.id) && <span className="mini-tag">{t('Today|今日')}</span>}
              </b>
              <small>
                {placeArea(item, t)} · {t(kindNames[item.kind])}
              </small>
            </div>
            <div className="nearby-mini-dist">
              <strong>{distance(item.dist)}</strong>
              <small>{t(item.travel.label)}</small>
            </div>
            <ChevronRight size={16} className="chev" />
          </button>
        ))}
      </div>
    </section>
  )
}

export function NearbyExplorer({ initialPlace, initialTarget, initialKind = 'all', day, hearts, t, open }) {
  const todayList = useMemo(() => dayPins(day || []), [day])
  const plannedIds = useMemo(() => todayList.map((x) => x.id), [todayList])
  const plannedSet = useMemo(() => new Set(plannedIds), [plannedIds])

  const defaultAnchorId = useMemo(() => {
    if (initialPlace && places[initialPlace.id]) return String(initialPlace.id)
    const preferred = todayList.find((x) => x.kind !== 'stay' && x.kind !== 'transit') || todayList[0]
    return String(preferred?.id ?? 28)
  }, [initialPlace, todayList])

  const [anchorId, setAnchorId] = useState(defaultAnchorId)
  const [gpsPos, setGpsPos] = useState(null)
  const [geoMsg, setGeoMsg] = useState('')
  const [kind, setKind] = useState(initialKind)
  const [unplannedOnly, setUnplannedOnly] = useState(false)
  const [routeInfo, setRouteInfo] = useState(null)

  const anchor = useMemo(() => {
    if (anchorId === 'here' && gpsPos) {
      return { id: 'here', name: t('My location|我的位置'), area: '', point: gpsPos }
    }
    return places[anchorId] || places[28]
  }, [anchorId, gpsPos, t])

  const [radiusKm, setRadiusKm] = useState(() => {
    const start = initialPlace && places[initialPlace.id] ? places[initialPlace.id] : places[defaultAnchorId]
    const baseR = defaultRadiusFor(start.point, start.id)
    if (initialTarget) {
      const d = km(start.point, initialTarget.point)
      if (baseR && d > baseR) return d <= 8 ? 8 : 0
    }
    return baseR
  })

  const candidates = useMemo(() => {
    return nearbyPlaces(anchor.point, {
      excludeId: anchor.id,
      maxKm: radiusKm || Infinity,
      kind,
      hearts,
      hideIds: unplannedOnly ? plannedIds : [],
    })
  }, [anchor, radiusKm, kind, hearts, unplannedOnly, plannedIds])

  const [targetId, setTargetId] = useState(() => (initialTarget ? initialTarget.id : null))

  // Keep target in sync with available candidates
  const target = useMemo(() => {
    if (targetId != null) {
      const found = candidates.find((c) => String(c.id) === String(targetId))
      if (found) return found
    }
    return candidates[0] || null
  }, [candidates, targetId])

  useEffect(() => {
    setRouteInfo(null)
  }, [anchor.id, target?.id])

  function recenter(newId) {
    setAnchorId(String(newId))
    const nextAnchor = newId === 'here' && gpsPos ? { id: 'here', point: gpsPos } : places[newId]
    if (nextAnchor) {
      setRadiusKm(defaultRadiusFor(nextAnchor.point, nextAnchor.id))
      setTargetId(null)
    }
  }

  function locate() {
    if (!navigator.geolocation) return setGeoMsg('Location unavailable|未能定位')
    setGeoMsg('Locating…|定位中…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const pt = [coords.latitude, coords.longitude]
        setGpsPos(pt)
        setAnchorId('here')
        setRadiusKm(defaultRadiusFor(pt, 'here'))
        setTargetId(null)
        setGeoMsg('')
      },
      () => setGeoMsg('Could not locate you. Pick a stop instead.|未能定位，請直接揀地點。'),
      { timeout: 10000 },
    )
  }

  const radii = [
    [1, '1 km'],
    [3, '3 km'],
    [8, '8 km'],
    [0, t('All|全部')],
  ]
  const filterKinds = [
    ['all', 'All|全部'],
    ['liked', 'Favorites|喜愛'],
    ['food', kindNames.food],
    ['cafe', kindNames.cafe],
    ['animal', kindNames.animal],
    ['shop', kindNames.shop],
    ['visit', kindNames.visit],
  ]

  return (
    <div className="nearby-explorer">
      <div className="nearby-controls">
        <div className="nearby-anchor-row">
          <label className="nearby-anchor-field">
            <span>{t('Center|中心地點')}</span>
            <AnchorSelect
              value={anchorId}
              onChange={recenter}
              day={day}
              hearts={hearts}
              t={t}
              position={gpsPos}
            />
          </label>
          <button className="btn" type="button" onClick={locate}>
            <LocateFixed size={17} />
            {t('Near me|目前位置')}
          </button>
        </div>
        {geoMsg && <p role="status" className="fine nearby-status">{t(geoMsg)}</p>}

        <div className="nearby-bars">
          <div className="nearby-pills" role="group" aria-label={t('Distance radius|距離範圍')}>
            {radii.map(([r, label]) => (
              <button
                key={r}
                type="button"
                className="pill"
                aria-pressed={radiusKm === r}
                onClick={() => setRadiusKm(r)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="nearby-toggle">
            <input
              type="checkbox"
              checked={unplannedOnly}
              onChange={(e) => setUnplannedOnly(e.target.checked)}
            />
            {t('Backups only|只睇未排備選')}
          </label>
        </div>

        <div className="chips nearby-kinds">
          {filterKinds.map(([k, label]) => (
            <button
              key={k}
              type="button"
              className="btn"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k === 'liked' && <Heart size={15} />}
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div className="nearby-workspace">
        <div className="nearby-map-col">
          <TravelMap
            full
            t={t}
            pins={candidates}
            anchor={anchor}
            target={target}
            radiusKm={radiusKm}
            plannedIds={plannedIds}
            hearts={hearts}
            onPin={(p) => setTargetId(p.id)}
            onRoute={setRouteInfo}
          />
          {target ? (
            <div className="route-card">
              <div className="route-card-top">
                <div className="route-endpoints">
                  <small className="route-from">
                    {placeName(anchor, t)} →
                  </small>
                  <h4>
                    <span
                      className="kind-dot"
                      style={{ background: kindColors[target.kind] || '#2c64a0' }}
                    />
                    {placeName(target, t)}
                  </h4>
                  <div className="facts">
                    {target.rating && (
                      <span>
                        <Star size={14} />
                        {target.rating.toFixed(1)}
                      </span>
                    )}
                    <span>
                      {placeArea(target, t)} · {t(kindNames[target.kind])}
                    </span>
                    {plannedSet.has(target.id) && (
                      <span className="mini-tag">{t('In today|今日已排')}</span>
                    )}
                  </div>
                </div>
                <div className="route-metric">
                  <strong>
                    {routeInfo?.exact
                      ? distance(routeInfo.meters / 1000)
                      : distance(target.dist)}
                  </strong>
                  <span>
                    {routeInfo?.exact
                      ? t(`Walk ~${routeInfo.minutes} min|實路步約 ${routeInfo.minutes} 分鐘`)
                      : t(target.travel.label)}
                  </span>
                </div>
              </div>

              <p className="route-note">{t(target.info)}</p>
              {routeInfo?.exact && (
                <small className="route-hint">
                  {t(
                    `Street path shown on map · ${distance(target.dist)} straight line|地圖已顯示實際步行路線 · 直線 ${distance(target.dist)}`,
                  )}
                </small>
              )}
              {!routeInfo?.exact && (
                <small className="route-hint">
                  {target.dist > 1.5
                    ? t(
                        `Straight-line ${distance(target.dist)} · est. ${target.travel.transitMin} min transit or ${target.travel.walkMin} min walk|直線 ${distance(target.dist)} · 估計搭車約 ${target.travel.transitMin} 分鐘 / 步行約 ${target.travel.walkMin} 分鐘`,
                      )
                    : t(
                        `Straight-line ${distance(target.dist)} · est. ${target.travel.walkMin} min walk|直線 ${distance(target.dist)} · 估計步行約 ${target.travel.walkMin} 分鐘`,
                      )}
                </small>
              )}
              {target.kind === 'food' && (
                <small className="route-beef">
                  {t('Hung avoids beef — check broth & menu|Hung 唔食牛，留意湯底同餐牌')}
                </small>
              )}

              <div className="route-actions">
                <a
                  href={directions(target, anchor, target.travel.preferWalk ? 'walking' : 'transit')}
                  target="_blank"
                  rel="noreferrer"
                  className="action"
                >
                  {target.travel.preferWalk ? <Footprints size={17} /> : <TrainFront size={17} />}
                  {t(
                    target.travel.preferWalk
                      ? 'Walk directions|步行導航'
                      : 'Transit route|鐵路導航',
                  )}
                </a>
                <a
                  href={directions(target, anchor, target.travel.preferWalk ? 'transit' : 'walking')}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  <Navigation size={16} />
                  {t(target.travel.preferWalk ? 'Transit|鐵路' : 'Walk|步行')}
                </a>
                <button
                  type="button"
                  className="btn"
                  onClick={() => recenter(target.id)}
                  title={t('Set as new center|改以呢度為中心')}
                >
                  <Crosshair size={16} />
                  {t('Center here|由呢度再搵')}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => open('add', { p: target })}
                >
                  <CalendarPlus size={16} />
                  {t('Add|加入行程')}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => open('place', { p: target })}
                >
                  <Info size={16} />
                  {t('Details|詳情')}
                </button>
              </div>
            </div>
          ) : (
            <div className="route-card empty">
              <p>
                {t(
                  'No list places in this range. Try expanding to 8 km or All.|呢個範圍暫時冇名單地點，試下放大去 8 km 或「全部」。',
                )}
              </p>
              {radiusKm > 0 && (
                <button type="button" className="btn" onClick={() => setRadiusKm(0)}>
                  {t('Show all distances|顯示全部距離')}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="nearby-list-col">
          <div className="nearby-list-head">
            <strong>
              {candidates.length}{' '}
              {radiusKm
                ? t(`places within ${radiusKm} km|個地點喺 ${radiusKm} km 內`)
                : t('places sorted by distance|個地點按距離排序')}
            </strong>
          </div>
          <div className="nearby-list" role="list">
            {candidates.map((item, idx) => {
              const active = target && target.id === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={'nearby-row' + (active ? ' active' : '')}
                  onClick={() => setTargetId(item.id)}
                >
                  <span
                    className="nearby-num"
                    style={{ background: active ? '#e84b38' : kindColors[item.kind] || '#2c64a0' }}
                  >
                    {hearts.includes(item.id) ? '♥' : idx + 1}
                  </span>
                  <div className="nearby-row-info">
                    <b>
                      {placeName(item, t)}
                      {plannedSet.has(item.id) && (
                        <span className="mini-tag">{t('Today|今日')}</span>
                      )}
                    </b>
                    <small>
                      {placeArea(item, t)} · {t(kindNames[item.kind])}
                      {item.rating ? ' · ★ ' + item.rating.toFixed(1) : ''}
                    </small>
                  </div>
                  <div className="nearby-row-dist">
                    <strong>{distance(item.dist)}</strong>
                    <small>{t(item.travel.label)}</small>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
