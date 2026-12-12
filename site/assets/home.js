import { clamp, ease, rise, story } from './tracks.js'
import { frame } from './curves.js'
import { renderer } from './gl.js'

const root = document.documentElement
const canvas = document.querySelector('#fibres')
const stage = document.querySelector('#stage')
const track = document.querySelector('#track')
const scenes = [...document.querySelectorAll('.scene')]
const nav = [...document.querySelectorAll('.transport nav a')]
const advance = document.querySelector('.advance')
const motion = document.querySelector('.motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const flat = matchMedia('(max-height:540px), (max-height:610px) and (orientation:landscape)')
const gl = canvas.getContext('webgl2', { antialias:false, alpha:false, depth:false, stencil:false })

let graphics, width, height, narrow, maxY, flow, paused = false
const boundaries = []
let previous = 0, elapsed = 0, time = 0, raf = 0, current = -1, scroll, target
const still = () => paused || flow
const request = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(tick) }

function init() {
  try {
    if (gl) graphics = renderer(canvas, gl)
  } catch (error) {
    console.warn('WebGL initialization failed',error)
  }
  resize()
}

function resize() {
  width = innerWidth
  height = innerHeight
  narrow = width <= 820 || width < height
  if (graphics) {
    try {
      graphics.resize(width,height,Math.min(devicePixelRatio,1.6,Math.sqrt(5000000 / (width*height))))
    } catch (error) {
      graphics = null
      console.warn('WebGL unavailable',error)
    }
  }
  // Real document flow keeps every link reachable without the animated canvas.
  const wasFlow = flow
  flow = flat.matches || reduced.matches || !graphics
  root.classList.toggle('js',!flow)
  root.classList.toggle('static-art',flow && Boolean(graphics))
  maxY = Math.max(1,track.offsetHeight - height)
  for (const [i, scene] of scenes.entries()) {
    const id = nav[i].hash.slice(1)
    track.children[i].id = flow ? '' : id
    scene.id = flow ? id : ''
    boundaries[i] = narrow ? 1 - scene.offsetTop / height : 0
  }
  // Preserve the destination, even if the viewport changes during an anchor jump.
  if (wasFlow === false && !flow && target !== undefined) scrollTo(0,target * maxY / 18)
  if (wasFlow !== undefined && wasFlow !== flow && current >= 0) {
    if (!flow) scroll = undefined
    document.getElementById(nav[current].hash.slice(1)).scrollIntoView()
  }
  request()
}

function scramble(scene) {
  const columns = [...scene.querySelectorAll('[data-decode]')].map(el => {
    const label = el.textContent
    el.setAttribute('aria-label',label)
    return { el, label, glyphs: [], tick: -1 }
  })
  return seconds => {
    columns.forEach((line, n) => {
      const t = seconds - .27 * n
      const { el, label } = line
      if (still() || t > .028 * label.length) {
        if (line.glyphs.length) {
          el.textContent = label
          line.glyphs = []
        }
        el.style.opacity = ''
        return
      }
      el.style.opacity = t < 0 ? 0 : 1
      if (t < 0 || line.tick === Math.floor(t*28)) return
      line.tick = Math.floor(t*28)
      if (!line.glyphs.length) {
        line.glyphs = Array.from(label, char => {
          const glyph = document.createElement('i')
          glyph.textContent = char
          return glyph
        })
        el.replaceChildren(...line.glyphs)
        const widths = line.glyphs.map(g => g.getBoundingClientRect().width)
        line.glyphs.forEach((g, i) => { g.style.width = widths[i] + 'px' })
      }
      line.glyphs.forEach((g, i) => {
        const done = i <= t/.028 || label[i] === ' '
        g.style.opacity = done ? 1 : .45
        g.textContent = done ? label[i] : String.fromCharCode(65 + Math.floor(Math.random()*26))
      })
    })
  }
}

const decode = scenes.map(scramble)
const starts = [0,0,0,0]
const introText = document.querySelector('.intro')
const primary = document.querySelector('.primary')
const secondary = document.querySelector('.secondary')
const title = document.querySelector('.hero .eyebrow')
const header = document.querySelector('.masthead')

function paint(scene, i, opacity, y = 0) {
  const show = flow || opacity > .001
  if (scene.inert === show) {
    scene.inert = !show
    scene.setAttribute('aria-hidden',String(!show))
    starts[i] = elapsed
  }
  if (!show) return
  scene.style.opacity = flow ? 1 : opacity
  scene.style.setProperty('--y', (still() ? 0 : y) + 'vh')
  decode[i](i ? elapsed - starts[i] : elapsed - .13)
}

function progress(index) {
  if (index === current) return
  current = index
  nav.forEach((a, i) => i === index ? a.setAttribute('aria-current','step') : a.removeAttribute('aria-current'))
  const end = index === 3
  advance.classList.toggle('last',end)
  advance.href = nav[(index + 1) % nav.length].href
  advance.querySelector('b').textContent = end ? 'TOP' : 'SCROLL'
  advance.setAttribute('aria-label',end ? '返回顶部' : '下一幕')
}

function tick(now) {
  raf = 0
  const dt = previous ? Math.min(100,now - previous) : 0
  previous = now
  target = flow ? 0 : 18 * clamp(scrollY / maxY)
  if (scroll === undefined || still() || Math.abs(target-scroll) < .002) scroll = target
  else scroll = target + (scroll-target)*Math.exp(-dt/150)

  time += still() ? 0 : dt/1000
  if (still() || target > .1) elapsed = Math.max(3.1,elapsed)
  elapsed += dt/1000
  const t = story(scroll)
  const b = ease(4.72,4.98,t)*(1-ease(7,7.9,t))
  const c = ease(13.9,14.08,t)*(1-ease(15.75,16.45,t))
  const out = ease(3.6,3.95,t)
  const card = rise(t)
  if (!header.dataset.ready) {
    header.style.opacity = ease(.067,.13,elapsed)
    title.style.opacity = ease(.13,.45,elapsed)
    introText.style.opacity = ease(.97,1.3,elapsed)
    primary.style.clipPath = `inset(0 ${100*(1-ease(.83,1.13,elapsed))}% 0 0 round 36px)`
    secondary.style.opacity = ease(1.17,1.3,elapsed)
    if (elapsed >= 1.3) header.dataset.ready = 'true'
  }
  paint(scenes[0],0,1-out,-75*out)
  paint(scenes[1],1,b,-52*ease(7,7.9,t))
  paint(scenes[2],2,c,-28*ease(15.75,16.45,t))
  paint(scenes[3],3,ease(0,.32,card),62*(1-card))
  stage.classList.toggle('rising',card > 0 && card < 1 && !still())
  scenes[3].style.rotate = `x ${still() ? 0 : 48*(1-card)}deg`
  progress(t < 4.72 ? 0 : t < 13.9 ? 1 : t < 19.55 ? 2 : 3)

  if (graphics) {
    const shade = Math.max(1-out,b,c*Number(narrow))
    const geometry = frame(t,time,elapsed,width,height,1 - boundaries[3])
    graphics.draw(geometry,shade,flow && narrow ? .67 : boundaries[current])
  }
  if (!still()) request()
}

motion.addEventListener('click', () => {
  paused = !paused
  root.classList.toggle('paused',paused)
  motion.setAttribute('aria-pressed',String(paused))
  motion.setAttribute('aria-label',paused ? '播放动画' : '暂停动画')
  previous = 0
  request()
})
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault()
  graphics = null
  resize()
})
canvas.addEventListener('webglcontextrestored',init)
document.addEventListener('visibilitychange',() => {
  previous = 0
  if (document.hidden) {
    cancelAnimationFrame(raf)
    raf = 0
  } else request()
})
addEventListener('scroll',() => { if (!flow) request() },{passive:true})
addEventListener('resize',resize)
reduced.addEventListener('change',resize)
init()
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
