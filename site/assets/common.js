const menu = document.querySelector('.path-menu')
const finder = document.querySelector('#finder')
const input = finder.querySelector('input')
const results = finder.querySelector('.results')
const trigger = document.querySelector('[data-search]')
let records, selection

if (!/Mac|iPhone|iPad/.test(navigator.platform)) trigger.querySelector('kbd').textContent = 'Ctrl K'
document.addEventListener('click',e => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false
  const open = e.target.closest('[data-open]')
  if (open) document.getElementById(open.dataset.open).showModal()
  const dialog = e.target.closest('dialog')
  if (dialog && (e.target === dialog || e.target.closest('[data-close], a'))) dialog.close()
})
document.addEventListener('focusin',e => {
  if (!menu.contains(e.target)) menu.open = false
})
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (finder.open) finder.close()
    else showSearch()
  }
})

function pick(i) {
  const count = results.querySelectorAll('a').length
  if (!count) return
  results.children[selection]?.removeAttribute('aria-current')
  selection = (i + count) % count
  const active = results.children[selection]
  active.setAttribute('aria-current','true')
  active.scrollIntoView({block:'nearest'})
}

function message(text) {
  const p = document.createElement('p')
  p.textContent = text
  results.replaceChildren(p)
}

function search() {
  if (!records) return
  const q = input.value.trim().toLowerCase()
  const words = q.split(/\s+/)
  const matches = []
  for (const row of records) {
    const title = row.title.toLowerCase()
    const text = row.text.toLowerCase()
    if (!q) {
      if (row.first) matches.push(row)
      continue
    }
    const all = title + ' ' + row.page + ' ' + text
    if (!words.every(word => all.includes(word))) continue
    const score = (title === q ? 40 : title.includes(q) ? 20 : 0) +
      (text.includes(q) ? 8 : 0) + (row.first ? 4 : 0)
    matches.push({ ...row, score, start: Math.max(0,text.indexOf(words[0])-12) })
  }
  if (q) matches.sort((a,b) => b.score - a.score)
  results.replaceChildren()
  for (const row of matches.slice(0,40)) {
    const a = document.createElement('a')
    a.href = row.href
    if (row.first) {
      a.textContent = row.title.startsWith('交大科创生存手册（') ? row.page : row.title
    } else {
      const label = document.createElement('small')
      label.textContent = row.page
      a.append(label,row.title)
    }
    if (q && row.text) {
      const snippet = document.createElement('span')
      snippet.textContent = (row.start ? '…' : '') + row.text.slice(row.start,row.start+74)
      a.append(snippet)
    }
    results.append(a)
  }
  if (matches.length) pick(0)
  else message('没有找到相关内容')
}

async function showSearch() {
  document.querySelector('dialog[open]')?.close()
  finder.showModal()
  input.select()
  if (!records) {
    message('正在载入目录…')
    try {
      const response = await fetch(new URL('../search.json',import.meta.url))
      records = await response.json()
    } catch {
      message('暂时无法载入目录，请关闭后重试。')
      return
    }
  }
  search()
}

trigger.addEventListener('click',showSearch)
input.addEventListener('input',search)
input.addEventListener('keydown',e => {
  if (e.isComposing) return
  if (e.key === 'Enter') results.querySelector('[aria-current]')?.click()
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    pick(selection + (e.key === 'ArrowUp' ? -1 : 1))
  }
})
