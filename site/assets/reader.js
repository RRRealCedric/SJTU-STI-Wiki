const root = document.documentElement
const theme = document.querySelector('.theme')
const color = document.querySelector('meta[name="theme-color"]')

function updateTheme() {
  color.content = getComputedStyle(root).backgroundColor
  theme.setAttribute('aria-label',root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式')
}
updateTheme()
theme.addEventListener('click',() => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('vitepress-theme-appearance',root.dataset.theme) } catch {}
  updateTheme()
})

const headings = [...document.querySelectorAll('.prose h2,.prose h3')]
const links = [...document.querySelectorAll('.outline a')]
const progress = document.querySelector('.reading-progress')
let current, scheduled

function updateReading() {
  scheduled = false
  const fraction = Math.min(1,scrollY / Math.max(1,root.scrollHeight - innerHeight))
  progress.style.transform = `scaleX(${fraction})`
  const top = parseFloat(getComputedStyle(root).scrollPaddingTop) + 12
  let index = headings.findIndex(h => h.getBoundingClientRect().top > top)
  if (index === -1 || fraction === 1) index = headings.length
  const active = links[Math.max(0,index - 1)]
  if (active && active !== current) {
    current?.removeAttribute('aria-current')
    current = active
    active.setAttribute('aria-current','location')
    const nav = active.parentElement
    if (active.offsetTop < nav.scrollTop || active.offsetTop + active.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = active.offsetTop - nav.clientHeight / 3
    }
  }
}
function refresh() {
  if (!scheduled && progress) scheduled = requestAnimationFrame(updateReading)
}
addEventListener('resize',refresh)
addEventListener('scroll',refresh,{passive:true})
refresh()
