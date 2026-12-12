import * as anim from './tracks.js'
const { mix, ease } = anim
const { sin, cos, PI } = Math

// Each row contains 21 control points (screen xy, camera distance, radiance)
// followed by the width/focus and reveal/wall parameters of one ribbon.
export const steps = 20
export const stride = steps + 3
export const capacity = 1024
const tau = 2 * PI
const halfHeight = 6 * Math.tan(PI / 12)
const curve = new Float32Array(capacity * stride * 4)
const sprites = new Float32Array((capacity * 2 + 48) * 4)
let count, dots, aspect, short, clock, story, intro, size

let seed = 3321
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
const seeds = Array.from({ length: 1600 }, () => Float32Array.from({length: 8}, random))

function point(i, x, y, w, light) {
  const offset = (count * stride + i) * 4
  curve[offset] = x
  curve[offset + 1] = y
  curve[offset + 2] = w
  curve[offset + 3] = light
}
function finish(width, focus, blur, hue, length = 1, wall = -1, cut = 0, softness = .04) {
  point(steps + 1, width, focus, blur, hue)
  point(steps + 2, length, wall, cut, softness)
  count++
}
function dot(x, y, diameter, intensity) {
  if (x < -.15 || x > 1.15 || y < -.15 || y > 1.15 || intensity < .001) return
  const offset = dots++ * 4
  sprites[offset] = x
  sprites[offset + 1] = y
  sprites[offset + 2] = diameter
  sprites[offset + 3] = intensity
}

function fan(second) {
  const t = story
  const shift = ease(7, 9.6, t)
  const zoom = anim.dolly(t)
  const lift = ease(3.2, 4.9, t)
  const exit = ease(9.2, 11.6, t)
  const wall = second ? anim.wall2(t) : anim.wall(t) + exit * .47
  const cut = second ? ease(8.5, 9.05, t) : Math.max(ease(1.85, 3, intro), lift)
  const shine = second ? ease(8.55, 9, t) * (1 - ease(10.4, 11.2, t))
    : (mix(.85, 1.7, ease(3.2, 3.4, t))) * (1 - ease(7.2, 8.2, t))
  const x0 = second ? mix(.605, 1.08, shift) : 1.023 + zoom * .094 + exit * .4
  const y0 = second ? mix(short ? .31 : .5, .18, shift) : (short ? .34 : .55) + .25 * lift
  const reveal = second ? anim.brush(t) : Math.max(anim.growth(intro), lift)
  const alpha = second ? 1 - ease(10.8, 12.7, t) : (1 - exit) * (1 - .45 * shift)
  const n = second ? 460 : 300
  const fill = second ? 1 : (.30 + .70 * Math.max(ease(.3, 2, intro), lift)) * (1 - .7 * shift)
  const spread = (second ? mix(1.05, 2.2, shift) : 2.05 * (1 - shift * .62)) * (short ? .85 : 1)
  const length = (second ? mix(.51, 1.03, shift) : 1.05) * (short ? 1.5 : 1)
  const gravity = second ? anim.droop(t) : .06
  const focus = second ? 8.8 - 2.8 * ease(7, 8.2, t) : 6 - zoom * .9
  const width = second ? mix(2.8, 1.9, ease(7, 8.2, t)) : 1.28
  const gate = short ? wall - .42 * (1 - ease(7.8, 9, t)) : wall

  // One stem connects the first wall to the brush.
  if (second && t > 4.15) {
    const progress = ease(4.15, 4.6, t)
    for (let i = 0; i <= steps; i++) {
      point(i, mix(1, x0, i / steps), y0, 6, 1.7 * alpha)
    }
    finish(2.6, 6, 0, 1, progress)
    dot(x0, y0, 122, progress * .43)
    dot(x0, y0, 25, progress * 4)
  }
  if (!reveal || !alpha) return
  for (let j = 0; j < n; j++) {
    const [a, b, c, d, e, f, g, h] = seeds[j + (second ? 300 : 0)]
    if (h > fill + .035) continue
    const fade = 1 - ease(fill, fill + .035, h)
    const angle = sin((a - .5) * 2.55)
    const layer = b < .55 ? mix(angle, Math.round(angle * 3) / 3, .86) : angle
    const target = .5 * spread * (layer + .09 * (d - .5))
    const bend = (second ? .13 : .18) + .21 * c
    const phase = tau * (a * 1.35 + d * .34)
    const speed = .55 + .6 * f
    const wave = .06 + .14 * g + .15 * lift * (1 - shift)
    const frequency = 1.6 + 2 * b
    const azimuth = (e - .5) * 1.4
    const front = e > .965
    const full = length * (.78 + .28 * f)
    const step = full / steps
    const edge = gate + .035 * (g - .5)
    const light = (.105 + .72 * c ** 3) * alpha * fade * (second ? .48 : 1)
    let x = 0, y = 0, lastX = x0, lastY = y0, hit = false
    point(0, x0, y0, 6 - zoom * (second ? 0 : .9), light)
    for (let i = 1; i <= steps; i++) {
      const u = (i - .5) / steps
      const s = u * full * (second ? 2.6 : 2.9)
      const k = s / bend
      const trumpet = 1 - mix(Math.exp(-k), Math.exp(-k * k), b)
      const curl = u * target * (.14 + .35 * lift) * (1 - d)
      const flow = sin(s * frequency + phase - clock * speed * 1.4) * wave * ease(0, .35, u)
      const arc = second ? -.04 : .17 * cos(s * 2.72 + .2 * sin(clock * .4)) - .025
      const heading = Math.max(-1.62, target * trumpet + flow + curl + arc - gravity * u * u)
      x += step * cos(heading)
      y += step * sin(heading)
      const depth = 6 - (second ? 0 : zoom * (.90 + .18 * x)) - x * (azimuth + (front ? 2.6 : 0))
      const w = Math.max(1.45, depth)
      const sx = x0 - x * 6 / w
      const sy = y0 - y * aspect * (short ? 1.36 : 1) * 6 / w
      const flux = .78 + .22 * sin(phase + 15 * u + clock * speed)
      point(i, sx, sy, w, light * flux * (1 - u * .28))

      // Locate the first intersection on this very curve, never on a separate plane.
      const beadX = edge + (d < .62 ? -.008 : .02 + .41 * b)
      if (!hit && sx <= beadX && lastX > beadX && i / steps <= reveal + .03) {
        const v = (lastX - beadX) / (lastX - sx)
        const r = Math.min(13, (3 + 10 * f * f) * 6 / w) * size
        const power = cut * shine * (.7 + 1.2 * g) * (.72 + .28 * sin(clock * 1.55 + 40 * c)) * fade
        const by = mix(lastY, sy, v)
        if (e < .07) dot(beadX, by, Math.min(110, r * 7), power * .14)
        else {
          dot(beadX, by, r, power * 1.7)
          dot(beadX, by, r * 3.5, power * .14)
        }
        hit = true
      }
      lastX = sx
      lastY = sy
    }
    finish(width * (.55 + .9 * g), focus, front ? 4.1 : 1.45, .28 + .72 * c,
      reveal, edge, cut, short ? .11 : .056)
  }
}

function bokeh() {
  const amount = ease(.9, 1.8, intro) * (1 - ease(3.3, 4.6, story))
  if (!amount) return
  for (let i = 0; i < 30; i++) {
    const [a, b, c, d, e] = seeds[800 + i]
    const drift = clock * (.004 + .009 * c) + story * .025
    const x = .34 + ((a - drift) % 1 + 1) % 1 * .79
    const y = b + .035 * sin(clock * .37 + tau * d)
    dot(x, y, (10 + c * c * 150) * size, .42 * amount * (.2 + e * .65))
  }
}

// A single path from the left foreground into a double loop and past the lens.
const route = [
  [-1.5,-.8,-.1],[-1.1,-.52,0],[-.81,-.15,.14],[-.56,.29,.25],
  [-.35,.36,.16],[-.14,.2,0],[.16,-.22,-.15],[.42,-.33,-.1],
  [.63,-.14,.04],[.6,.16,.18],[.39,.35,.31],[.15,.23,.4],
  [-.09,-.015,.49],[-.10,-.28,.56],[.32,-.32,.7],[1.55,.36,.92],
]
function spline(t, dim) {
  const u = t * (route.length - 1)
  const n = Math.floor(u)
  const r = u - n
  const get = i => route[Math.min(route.length - 1, Math.max(n + i, 0))][dim]
  const a = get(-1), b = get(0), c = get(1), d = get(2)
  return b + .5 * r * (c - a + r * (2*a - 5*b + 4*c - d + r * (3*(b-c) + d-a)))
}

function beam() {
  const t = story
  const length = anim.beam(t)
  const morph = ease(12.6, 14.5, t)
  const tube = ease(16, 16.8, t)
  const roll = anim.roll(t)
  const radius = anim.radius(t)
  const twist = mix(.6, 2.75, morph)
  const centerX = anim.anchor(t)
  const centerY = (short ? .305 : .5) - morph * (short ? 0 : .135)
  const focus = 6 + 9 * ease(12.85, 13.25, t) * (1 - ease(13.45, 14, t))
  const tilt = .9 * ease(16, 18.45, t)
  const zoom = anim.scale(t)
  const z = anim.push(t)
  const scale = short ? Math.min(1, aspect * 1.25) : 1
  const opacity = 1 - ease(18.2, 18.6, t)
  const path = []
  for (let i = 0; i <= steps; i++) {
    const v = i / steps
    const sample = dim => {
      const r = .7 / steps
      if (i === 0 || i === steps) return spline(v,dim)
      return .5*spline(v,dim) + .25*(spline(v-r,dim) + spline(v+r,dim))
    }
    const y = sample(1)
    path.push([sample(0) - .7 * tilt, y * cos(tilt) - .28 * tilt, y * sin(tilt) + sample(2)])
  }
  // The cross-section must turn with the loop, including its vertical tangents.
  const normals = path.map((_, i) => {
    const before = path[Math.max(0, i - 1)]
    const after = path[Math.min(steps, i + 1)]
    const dx = after[0] - before[0], dy = after[1] - before[1]
    const length = Math.hypot(dx, dy)
    return [-dy / length, dx / length]
  })
  const straighten = ease(11.4, 13.2, t)
  const bloom = ease(0,.32,length)
  for (let j = 0; j < 250; j++) {
    const [a, b, c, d, e] = seeds[j + 35]
    const angle = tau * mix(a, (j % 72) / 72, morph) + clock * .12
    const start = angle - .5 * twist
    const end = angle + .5 * twist
    const reach = length * mix(.64 + .36 * e, 1, straighten)
    const intensity = (.12 + .64 * b) * mix(.48,.72,morph)
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      // Grow from a shared point on the wall. Vary the tip lengths until the
      // strands take their ordered positions around the two hourglass rings.
      const horn = radius * (.45 + 1.75 * d) * (u * u + .12 * u) * bloom
      const wave = (.045 * sin(u * 9 + clock + angle) + .135 * sin(u * 4.6 + clock * .34))
        * ease(0,.7,u) * bloom
      const axis = mix(-u * reach * 2.65 * aspect, (u - .5) * aspect * (short ? 3.3 : 3.98), straighten)
      const ring = mix(cos(angle) * horn + wave, mix(cos(start),cos(end),u) * radius, morph)
      const depth = mix(sin(angle) * horn, mix(sin(start),sin(end),u) * radius, morph)
      const [px, py, pz] = path[i]
      const [nx, ny] = normals[i]
      const ph = tau * a + u * 5 + clock
      const offset = sin(ph) * .05
      const satin = (.12 + 1.38 * cos(ph) ** 2) * .11
      const x = mix(axis * cos(roll) - ring * sin(roll), (px * 2.8 + nx * offset) * zoom, tube)
      const y = mix(axis * sin(roll) + ring * cos(roll), (py * 2.8 + ny * offset) * zoom, tube)
      const w = Math.max(.3, 6 - mix(depth, z + pz + cos(ph) * .055, tube))
      const f = 6 * scale / (w * 2 * halfHeight)
      const light = mix(intensity * mix(1 - .6 * u,1,morph),satin,tube) * opacity
      const sx = centerX + x * f / aspect
      const sy = centerY - y * f * (1 - .38 * morph * (1 - tube))
      point(i, sx, sy, w, light)
      if (i === 0 && j === 0) {
        dot(sx, sy, 112 * size, (1 - straighten) * bloom * .58)
        dot(sx, sy, 28 * size, (1 - straighten) * bloom * 3)
      }
    }
    finish(mix(1.25, 2.88, morph) * (.52 + .66 * e), focus, mix(1.7, .15, tube), .3 + .7 * c)
  }
}

function iris(panelTop) {
  const t = story
  const expand = ease(18.55, 20.2, t)
  const start = anim.inner(t)
  const end = anim.outer(t)
  const scale = short ? .64 : 1
  const tilt = mix(.8, .5, expand)
  const restingY = short ? Math.max(.23, panelTop - .1) : .32
  const y = mix(mix(.5, .4, expand), restingY, anim.rise(t))
  const fade = ease(18.55, 18.72, t)
  for (let j = 0; j < 720; j++) {
    const [a, b, c, d, e] = seeds[j + 800]
    const angle = tau * (j + b) / 720 + clock * .05
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const r = mix(start, end * (.86 + .24 * c), u) * scale
      const ph = angle + .06 * sin(u * 2 + a * tau + clock * .44)
      const w = 6 - r * sin(ph) * sin(tilt) + u * .23
      const f = r * 6 / (w * 2 * halfHeight)
      point(i, .5 + f * cos(ph) / aspect, y + f * sin(ph) * cos(tilt), w, fade * (.15 + b) * (1.1 - .4 * u))
    }
    finish(1 + d, 6, 1.2, e)
  }
  dot(.5, y, 148 * size, fade * (1 - expand) * 2)
}

export function frame(t, time, elapsed, width, height, panelTop = .36) {
  count = dots = 0
  aspect = width / height
  short = width <= 820 || aspect < 1
  size = short ? .73 : 1
  clock = time
  story = t
  intro = elapsed
  if (t < 11.6) fan(false)
  if (t > 4.15 && t < 12.7) fan(true)
  if (t > 9 && t < 18.6) beam()
  if (t > 18.55) iris(panelTop)
  bokeh()
  return { curve, sprites, count, dots, segments: t >= 16 && t < 18.55 ? 192 : 96 }
}
