import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDays, choices } from '../src/days.js'
import { encodeTripSync, decodeTripSync, buildGeminiPrompt } from '../src/sync.js'
import {
  places,
  allPlaces,
  zhNames,
  placeName,
  parseGoogleMapsInput,
  syncCustomPlaces,
  km,
  pinLink,
  appleMapsDirections,
  estimateTravel,
  travelAdvice,
  nearbyPlaces,
  defaultRadiusFor,
} from '../src/places.js'
import packing from '../src/packing.json' with { type: 'json' }

test('every plan combination preserves fixed connections and chronological order', () => {
  for (let mask = 0; mask < 2 ** Object.keys(choices).length; mask++) {
    const plan = Object.fromEntries(Object.keys(choices).map((key, i) => [key, !!(mask & (1 << i))]))
    const days = buildDays(plan, {})
    assert.equal(days.length, 9)
    for (const day of days) {
      const times = day.map((s) => s.time)
      assert.deepEqual([...new Set(times)].sort(), times)
      for (const s of day) {
        assert.ok(places[s.place])
        if (s.from) assert.ok(places[s.from])
        assert.notEqual(s.place, 4)
      }
    }
    assert.ok(days[1].some((s) => s.time === '21:00' && s.place === 27))
    assert.ok(days[3].some((s) => s.time === '10:02' && s.status === 'booked'))
    for (const d of [4, 5]) assert.ok(days[d].some((s) => s.place === 'ski' && s.time === '09:30'))
    assert.equal(
      days[8].find((s) => s.place === 'hnd' && s.icon === 'todo').time,
      plan.train ? '21:25' : '20:45',
    )
    assert.equal(days[8].at(-1).time, '23:55')
  }
})
test('40 unique saved pins, valid outbound links and flight distance', () => {
  assert.equal(new Set(allPlaces.map((p) => p.cid).filter(Boolean)).size, 40)
  for (const p of allPlaces) {
    assert.ok(p.point.every((v) => Number.isFinite(v)))
    assert.equal(new URL(pinLink(p)).host, 'www.google.com')
  }
  assert.ok(Math.abs(km(places.hkg.point, places.tpe.point) - 806) < 10)
})
test('packing checks and an optional stop survive rebuilding a day', () => {
  assert.equal(packing.length, 49)
  assert.equal(packing.filter((row) => row[2]).length, 9)
  const days = buildDays({}, { 2: [{ time: '11:00', place: 5 }] })
  assert.equal(days[2][1].from, 36)
  assert.equal(days[2][2].from, 5)
  assert.equal(days[2][1].custom, true)
})

test('nearbyPlaces sorts saved places by distance from Akihabara and estimates travel mode', () => {
  const akiba = places[28]
  const near = nearbyPlaces(akiba.point, { excludeId: akiba.id, maxKm: 2 })
  assert.ok(near.length >= 5)
  assert.equal(near[0].id, 'owl')
  assert.ok(near.some((p) => p.id === 'ocha'))
  assert.ok(near.every((p) => p.id !== 28 && p.id !== 4))
  for (let i = 1; i < near.length; i++) {
    assert.ok(near[i].dist >= near[i - 1].dist)
  }
  assert.equal(estimateTravel(0.8).preferWalk, true)
  assert.equal(estimateTravel(3.5).preferWalk, false)
  assert.equal(defaultRadiusFor(akiba.point, akiba.id), 3)
  const hidden = nearbyPlaces(akiba.point, { excludeId: akiba.id, hideIds: ['owl', 'ocha'] })
  assert.ok(!hidden.some((p) => p.id === 'owl' || p.id === 'ocha'))
})

test('swappable stops expose their plan choice key for inline switching', () => {
  const defaultDays = buildDays({}, {})
  assert.equal(defaultDays[1].find((s) => s.place === 'cap')?.choice, 'tokyo')
  assert.equal(defaultDays[1].find((s) => s.place === 23)?.choice, 'dinner')
  assert.equal(defaultDays[2].find((s) => s.place === 'gyu')?.choice, 'bbq')
  assert.equal(defaultDays[6].find((s) => s.place === 'ski')?.choice, 'xmas')
  assert.equal(defaultDays[8].find((s) => s.time === '16:30')?.choice, 'train')

  const altDays = buildDays({ tokyo: 1, dinner: 1, bbq: 1, xmas: 1, train: 1 }, {})
  assert.equal(altDays[1].find((s) => s.place === 'owl')?.choice, 'tokyo')
  assert.equal(altDays[1].find((s) => s.place === 8)?.choice, 'dinner')
  assert.equal(altDays[2].find((s) => s.place === 'toraji')?.choice, 'bbq')
  assert.equal(altDays[6].find((s) => s.place === 'ski')?.choice, 'xmas')
  assert.equal(altDays[8].find((s) => s.time === '17:20')?.choice, 'train')
})

test('animal café on Dec 20 can be swapped independently without flipping day order', () => {
  for (const cafe of ['cap', 'owl', 'oshi', 'asak']) {
    const indoor = buildDays({ tokyo: 0, cafe }, {})
    const cafeStop = indoor[1].find((s) => s.cafeStop)
    assert.equal(cafeStop?.place, cafe)
    assert.equal(cafeStop?.time, '15:00')
    assert.ok(indoor[1].some((s) => s.place === 22))
    assert.equal(indoor[1].find((s) => s.choice === 'dinner')?.from, cafe)

    const owlOrder = buildDays({ tokyo: 1, cafe }, {})
    const altCafeStop = owlOrder[1].find((s) => s.cafeStop)
    assert.equal(altCafeStop?.place, cafe)
    assert.equal(altCafeStop?.time, '13:00')
    assert.ok(owlOrder[1].some((s) => s.place === 28))
    assert.equal(owlOrder[1].find((s) => s.place === 'ocha')?.from, cafe)
  }
})

test('every place has a Traditional Chinese name for map tooltips and labels', () => {
  const zhT = (text = '') => text.split('|')[1] || text.split('|')[0]
  for (const p of allPlaces) {
    assert.ok(zhNames[p.id], `missing zhNames entry for place ${p.id}`)
    assert.equal(placeName(p, zhT), zhNames[p.id])
  }
})

test('swapping a stop replaces its place and updates the following leg origin', () => {
  const base = buildDays({}, {})
  const lunch = base[1].find((s) => s.place === 13)
  const swapped = buildDays({}, {}, { 1: { [lunch.id]: 'kamotonegi' } })
  const replaced = swapped[1].find((s) => s.id === lunch.id)
  assert.equal(replaced.place, 'kamotonegi')
  assert.equal(replaced.swapped, true)
  assert.equal(replaced.icon, 'food')
  const nextStop = swapped[1][swapped[1].indexOf(replaced) + 1]
  assert.equal(nextStop.from, 'kamotonegi')
})

test('parseGoogleMapsInput parses URLs and coordinates, and syncCustomPlaces registers/removes them', () => {
  const fromFullUrl = parseGoogleMapsInput(
    'https://www.google.com/maps/place/Ichiran+Shinjuku/@35.6905,139.7012,17z/data=!3m1!4b1!4m6!3m5!1s0x0!8m2!3d35.69092!4d139.70201',
  )
  assert.deepEqual(fromFullUrl.point, [35.69092, 139.70201])
  assert.equal(fromFullUrl.name, 'Ichiran Shinjuku')
  assert.equal(fromFullUrl.shortLink, false)

  const fromCoords = parseGoogleMapsInput('35.6895, 139.6917')
  assert.deepEqual(fromCoords.point, [35.6895, 139.6917])

  const fromShort = parseGoogleMapsInput('https://maps.app.goo.gl/abc123')
  assert.equal(fromShort.point, null)
  assert.equal(fromShort.shortLink, true)

  const beforeLen = allPlaces.length
  syncCustomPlaces([
    {
      id: 'custom-test-1',
      name: 'Test Spot',
      area: '新宿',
      kind: 'food',
      point: [35.69, 139.7],
      mapsUrl: 'https://maps.app.goo.gl/yefLrihL6DZJ4rnAA?g_st=ic',
    },
  ])
  assert.equal(allPlaces.length, beforeLen + 1)
  assert.equal(places['custom-test-1']?.customPlace, true)
  assert.equal(pinLink(places['custom-test-1']), 'https://maps.app.goo.gl/yefLrihL6DZJ4rnAA?g_st=ic')

  syncCustomPlaces([])
  assert.equal(allPlaces.length, beforeLen)
  assert.equal(places['custom-test-1'], undefined)
})

test('trip sync link encodes and decodes Chinese custom places, plan choices, and swaps cleanly', () => {
  const sample = {
    plan: { tokyo: 0, cafe: 'owl', dinner: 1 },
    swaps: { 4: { '18:00-6-food': 'commons' } },
    extras: { 1: [{ time: '16:00', place: 'custom-1' }] },
    customPlaces: [{ id: 'custom-1', name: '一蘭拉麵 新宿店', area: '新宿', kind: 'food', point: [35.69, 139.7] }],
    expenses: [{ id: 'ex-1', title: '拉麵', amount: 2400, payer: 'ping', split: 'aa', at: '12/20' }],
  }
  const token = encodeTripSync(sample)
  assert.ok(/^[A-Za-z0-9_-]+$/.test(token))
  assert.deepEqual(decodeTripSync(token), sample)
  assert.equal(decodeTripSync('invalid!!!'), null)
})

test('appleMapsDirections produces valid Apple Maps deep links for iPhone', () => {
  const transitUrl = new URL(appleMapsDirections(places[30], 'transit'))
  assert.equal(transitUrl.host, 'maps.apple.com')
  assert.equal(transitUrl.searchParams.get('dirflg'), 'r')
  assert.ok(transitUrl.searchParams.get('daddr').includes(','))

  const walkUrl = new URL(appleMapsDirections(places[30], 'walking'))
  assert.equal(walkUrl.searchParams.get('dirflg'), 'w')
})

test('buildGeminiPrompt includes live day stops, no-beef rule, hotel, nearby spots, and full-trip toggle', () => {
  const days = buildDays({ cafe: 'owl' }, {})
  const zhT = (text = '') => text.split('|')[1] || text.split('|')[0]
  const dayPrompt = buildGeminiPrompt({
    d: 1,
    days,
    notes: { 1: '記得拎退稅 QR' },
    hotel: { zhName: '上野燦路都星辰酒店', jpName: 'ホテルサンルートステラ上野', jpAddr: '〒110-0005 東京都台東区上野7-7-1' },
    weatherText: '2°C–8°C，晴朗',
    nearbyNames: ['壽司處 二ノ宮 新宿本店'],
    includeFullTrip: false,
    question: '今晚食咩好？',
    dateForDay: (i) => `12月${19 + i}日`,
    titleForDay: () => '東京散策',
    placeLabel: (id) => placeName(places[id], zhT),
    t: zhT,
  })
  assert.ok(dayPrompt.includes('Hung 唔食牛'))
  assert.ok(dayPrompt.includes('秋葉原貓頭鷹'))
  assert.ok(dayPrompt.includes('記得拎退稅 QR'))
  assert.ok(dayPrompt.includes('今晚食咩好？'))
  assert.ok(!dayPrompt.includes('### 第 5 日'))

  const fullPrompt = buildGeminiPrompt({
    d: 1,
    days,
    allHotels: [{ zhName: '上野燦路都星辰酒店', jpName: 'ホテルサンルートステラ上野', jpAddr: '〒110-0005', note: 'note|備註' }],
    allPlacesList: allPlaces.filter((p) => p.id !== 4),
    essentials: [['Baggage|行李', '23 kg|23 kg 寄艙']],
    includeFullTrip: true,
    dateForDay: (i) => `12月${19 + i}日`,
    titleForDay: () => '行程',
    placeLabel: (id) => placeName(places[id], zhT),
    t: zhT,
  })
  assert.ok(fullPrompt.includes('### 第 1 日'))
  assert.ok(fullPrompt.includes('### 第 5 日'))
  assert.ok(fullPrompt.includes('### 第 9 日'))
  assert.ok(fullPrompt.includes('23 kg 寄艙'))
  assert.ok(fullPrompt.includes('The Commons 餐酒館'))
  assert.ok(fullPrompt.includes('EVA Air BR852'))
})

test('travelAdvice recommends walk time and best transport line for Tokyo and Hakuba pairs', () => {
  const shortWalk = travelAdvice(places[9], places.owlpark)
  assert.equal(shortWalk.bestMode, 'walking')
  assert.ok(shortWalk.headline.includes('建議步行'))

  const yamanote = travelAdvice(places[30], places.owlpark)
  assert.equal(yamanote.bestMode, 'transit')
  assert.ok(yamanote.headline.includes('JR 山手線'))
  assert.ok(yamanote.walkText.includes('分鐘'))

  const hakubaShuttle = travelAdvice(places[38], places.torico)
  assert.equal(hakubaShuttle.bestMode, 'driving')
  assert.ok(hakubaShuttle.headline.includes('白馬接駁巴士或的士'))
})

test('deleting and reordering stops updates the day list and recalculates leg origins', () => {
  const base = buildDays({}, {})
  const day2 = base[1]
  const lunch = day2.find((s) => s.place === 13)
  const cafe = day2.find((s) => s.cafeStop)

  const afterDelete = buildDays({}, {}, {}, { hidden: { 1: [lunch.id] } })
  assert.equal(afterDelete[1].length, day2.length - 1)
  assert.ok(!afterDelete[1].some((s) => s.id === lunch.id))
  const cafeAfterDel = afterDelete[1].find((s) => s.id === cafe.id)
  assert.equal(cafeAfterDel.from, 22)

  const reorderedIds = day2.map((s) => s.id)
  const li = reorderedIds.indexOf(lunch.id)
  const ci = reorderedIds.indexOf(cafe.id)
  ;[reorderedIds[li], reorderedIds[ci]] = [reorderedIds[ci], reorderedIds[li]]
  const afterReorder = buildDays({}, {}, {}, { order: { 1: reorderedIds } })
  assert.equal(afterReorder[1][li].id, cafe.id)
  assert.equal(afterReorder[1][ci].id, lunch.id)
  assert.equal(afterReorder[1][ci].from, cafe.place)
})
