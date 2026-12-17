import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDays, choices } from '../src/days.js'
import { places, allPlaces, km, pinLink } from '../src/places.js'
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
