import test from 'node:test'
import assert from 'node:assert/strict'
import { frame, capacity, stride } from '../assets/curves.js'
import { story, track } from '../assets/tracks.js'

test('scroll targets land on the intended scene in either direction', () => {
  const keyframes = [[0,3.2],[2.5,5.7],[3,7],[10.5,14.5],[11.1,15.7],[18,22.6]]
  for (const [s, time] of keyframes.concat([...keyframes].reverse())) {
    assert.ok(Math.abs(story(s) - time) < 1e-6)
  }
})

test('easing holds plateaus and never overshoots a sharp turn', () => {
  const f = track(0,0, .1,1, 2,2, 3,2, 3.1,0)
  for (let i = 0; i <= 310; i++) {
    const t = i / 100
    assert.ok(f(t) >= 0 && f(t) <= 2)
    if (t >= 2 && t <= 3) assert.equal(f(t),2)
    if (t < 2) assert.ok(f(t+.01) >= f(t))
  }
  assert.equal(f(-1),0)
  assert.equal(f(10),0)
})

for (const [w,h] of [[1440,900],[390,844]]) {
  test(`${w}×${h} geometry stays finite and within the GPU buffers at all transitions`, () => {
    const times = Array.from({length:195},(_,i) => 3.2+i/10)
    times.push(9.001, 18.551, 18.599)
    for (const t of times) {
      const { count, dots, curve, sprites } = frame(t, t, 3.1, w, h)
      assert.ok(count > 0 && count <= capacity, `${count} strands at ${t}`)
      assert.ok(dots*4 <= sprites.length)
      assert.ok(curve.subarray(0, count*stride*4).every(Number.isFinite))
      assert.ok(sprites.subarray(0, dots*4).every(Number.isFinite))
    }
  })
}
