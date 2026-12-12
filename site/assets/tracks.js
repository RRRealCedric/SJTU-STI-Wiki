export const clamp = t => Math.min(1, Math.max(0, t))
export const mix = (a, b, t) => a + (b - a) * t
export function ease(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Monotone Hermite interpolation. Flatten extrema and constrain each interval
// to the Fritsch–Carlson circle so even the camera's fastest moves settle.
export function track(...points) {
  const xs = [], ys = []
  for (let i = 0; i < points.length; i += 2) {
    xs.push(points[i])
    ys.push(points[i + 1])
  }
  const last = xs.length - 1
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]))
  const m = xs.map((_, i) => slopes[i - 1] * slopes[i] > 0 ? (slopes[i - 1] + slopes[i]) / 2 : 0)
  slopes.forEach((d, i) => {
    if (!d) return
    const k = Math.hypot(m[i] / d, m[i + 1] / d)
    if (k > 3) {
      m[i] *= 3 / k
      m[i + 1] *= 3 / k
    }
  })
  return value => {
    if (value <= xs[0]) return ys[0]
    if (value >= xs[last]) return ys[last]
    let i = 0
    while (value > xs[i + 1]) i++
    const h = xs[i + 1] - xs[i]
    const t = (value - xs[i]) / h
    return mix(ys[i], ys[i + 1], t * t * (3 - 2 * t)) +
      h * t * (1 - t) * ((1 - t) * m[i] - t * m[i + 1])
  }
}

export function story(s) {
  if (s < 2.5) return s + 3.2
  if (s < 3) return 5.7 + (s - 2.5) * 2.6
  if (s < 10.5) return s + 4
  if (s < 11.1) return 14.5 + (s - 10.5) * 2
  return s + 4.6
}

export const growth = track(.2,0, .4,.26, .6,.43, 1,.72, 1.5,.9, 2.1,1)
export const dolly = track(3.2,0, 3.6,.5, 4,2.4, 4.4,3.2, 5.4,3.5)
export const wall = track(3.2,.47, 3.6,.48, 4.6,.53, 7,.55)
export const brush = track(4.6,0, 4.7,.2, 4.85,.38, 5,.52, 5.2,.68, 5.5,.86, 5.9,1)
export const droop = track(7,2.1, 7.6,.9, 8.2,.2, 9.2,.1)
export const wall2 = track(8.5,.38, 9.1,.49, 9.25,.52, 9.8,.58, 10.5,.62, 11.5,.7)
export const beam = track(9,0, 9.3,.2, 9.6,.45, 10,.8, 10.4,1)
export const anchor = track(9,.5, 9.25,.52, 9.8,.58, 10.5,.62, 11.5,.66, 13,.5)
export const roll = track(10.4,0, 12,-.35, 12.4,-.52, 12.8,-.7, 13.1,-1.15, 13.4,-1.8, 13.7,-2.62, 14,-3.1, 14.5,-Math.PI)
export const radius = track(9,.04, 10.4,.40, 12,.09, 13.4,.62, 14,1, 14.6,1.35, 15.7,1.35, 16.4,.03)
export const scale = track(16,.7, 16.4,.82, 16.8,.98, 17.2,1.08, 17.6,1.22, 18,1.5, 18.4,1.9)
export const push = track(16,0, 16.7,.6, 17,.9, 17.5,1.4, 18,3, 18.4,4.4)
export const inner = track(18.6,.03, 18.8,.04, 19.2,.09, 19.6,.16, 20.2,.32)
export const outer = track(18.6,.05, 18.8,.09, 19.2,.19, 19.6,.45, 20.2,.95)
export const rise = track(19.3,0, 20.2,.45, 21.4,.85, 22.6,1)
