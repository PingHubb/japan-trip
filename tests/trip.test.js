import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDays, choices } from '../src/days.js'
import { places, allPlaces, km, pinLink, estimateTravel, nearbyPlaces, defaultRadiusFor } from '../src/places.js'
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
