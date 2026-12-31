import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ascent, flight, metres, toTime, visibility } from '../lib/timeline.ts'

test('the dive is deepest where the stream begins and ends back at the surface', () => {
  assert.equal(metres(0), 3)
  assert.equal(metres(6), 200)
  assert.equal(metres(7), 3)
  for (let t = 0; t < 6; t += 0.1) assert.ok(metres(t + 0.1) >= metres(t))
  for (let t = 6; t < 7; t += 0.1) assert.ok(metres(t + 0.1) <= metres(t))
})

test('the contact text waits for the surface', () => {
  assert.equal(visibility(3, 6.4), 0)
  assert.equal(visibility(3, 7), 1)
  assert.equal(ascent(6), 0)
  assert.equal(ascent(7), 1)
})

test('without projects one flight joins about to the sea floor', () => {
  assert.equal(toTime(2.5, false), 2.5)
  assert.equal(toTime(4.5, false), 6.5)
  assert.equal(toTime(4.5, true), 4.5)
  let last = 0
  for (let s = 3; s <= 4; s += 0.01) {
    const t = toTime(s, false)
    assert.ok(t <= 4 || t >= 5, 'never rests at the missing stop')
    assert.ok(flight(t) >= last && flight(t) - last < 0.03, 'no jump')
    last = flight(t)
  }
  assert.equal(metres(toTime(4, false), false), 200)
})
