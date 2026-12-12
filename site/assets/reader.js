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

// Copy one working template, stopping before its editorial notes or the next template.
for (const heading of document.querySelectorAll('[data-page="templates"] h2')) {
  if (heading.id === '核心问题') continue
  if (heading.id === '内容贡献检查') break
  const blocks = []
  for (let node = heading.nextElementSibling; node && node.tagName !== 'H2'; node = node.nextElementSibling) {
    if (/^(使用说明：|常见误用：|避免提问：)/.test(node.textContent)) break
    blocks.push(node)
  }
  if (!blocks.length) continue

  const button = document.createElement('button')
  button.className = 'copy'
  button.setAttribute('aria-label', '复制' + heading.textContent)
  button.setAttribute('aria-live', 'polite')
  button.textContent = '复制'
  heading.append(button)
  let timer
  button.addEventListener('click', async () => {
    const text = blocks.map(node => node.tagName === 'UL'
      ? [...node.children].map(item => '- ' + item.innerText).join('\n')
      : node.innerText).join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = '已复制'
    } catch {
      const range = document.createRange()
      range.setStartBefore(blocks[0])
      range.setEndAfter(blocks.at(-1))
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      button.textContent = '请手动复制'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { button.textContent = '复制' }, 2200)
  })
}
