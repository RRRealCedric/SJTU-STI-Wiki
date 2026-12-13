import { base, origin, repo, branch, sections, pages, paths, link, preface, shortcuts } from './catalog.mjs'
import { escape } from './markdown.mjs'
import { icon, mark } from './icons.mjs'

const source = `${repo}/tree/${branch}`
const github = `<a class="icon-button" aria-label="GitHub 仓库" href="${source}" target="_blank" rel="noopener">${icon('github')}</a>`
const search = `<button class="search-button" data-search aria-label="搜索手册" aria-keyshortcuts="Meta+k Control+k" aria-haspopup="dialog">
  ${icon('search')}<span>搜索手册</span><kbd>⌘ K</kbd></button>`

function header(home) {
  const list = `<nav class="top-links" aria-label="主导航">
    <a href="${preface}">发刊词</a>
    <details class="path-menu"><summary>入门指南 ${icon('caret')}</summary>
      <div class="path-popover">
        ${paths.map(p => `<a href="${link(p.key)}"><span>${p.label}<small>${p.detail}</small></span>${icon('next')}</a>`).join('')}
        <a href="${base}#outcomes">项目成果 ${icon('next')}</a>
      </div>
    </details>
    <a href="${link('map')}">项目与赛事</a>
    <a href="${link('templates')}">实用模板</a>
  </nav>`
  return `<a class="skip" href="#main">跳到正文</a>
    <header class="masthead"><div class="bar">
      <a class="brand" href="${base}" aria-label="SJTU STI Wiki 首页">${mark}<span lang="en">SJTU STI <i>Wiki</i></span></a>
      ${list}
      <div class="actions">
        ${search}
        ${home ? '' : `<button class="icon-button theme" aria-label="切换阅读主题">${icon('moon')}${icon('sun')}</button>`}
        ${github}
        <button class="icon-button menu-toggle" aria-label="打开导航" aria-haspopup="dialog" data-open="menu">${icon('menu')}</button>
      </div>
    </div></header>`
}

function directory(current) {
  return sections.map(({ label, pages }) => `<div class="nav-group"><h3>${label}</h3>
    ${pages.map(p => `<a href="${link(p.key)}" ${p.key === current ? 'aria-current="page"' : ''}>${p.label}</a>`).join('')}
  </div>`).join('')
}

function drawer(id, label, content) {
  return `<dialog id="${id}" class="drawer" aria-label="${label}"><div class="drawer-bar">${label}
    <button class="icon-button" data-close aria-label="关闭">${icon('close')}</button>
    </div><nav>${content}</nav></dialog>`
}

export function layout({ title, file = '', key, content, home = false }) {
  const description = '交大科创生存手册为上海交通大学学生整理本科科研、竞赛和创业指南。查 PRP、大创和赛事报名，看交大学生的项目实例，复制导师邮件、答辩题库和访谈提纲等 18 份模板。'
  const mode = home ? 'home' : 'reader'
  const name = escape(title) + ' · SJTU STI Wiki'
  return `<!doctype html>
<html lang="zh-CN" class="${mode}" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${name}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="上海交通大学校团委科创协会">
  <meta name="theme-color" content="#0e0904">
  <meta property="og:title" content="${name}">
  <meta property="og:description" content="${description}">
  <link rel="canonical" href="${origin}${base}${encodeURI(file)}">
  <link rel="icon" href="${base}assets/loop.svg">
  <link rel="preload" as="font" type="font/woff2" href="${base}assets/fonts/serif.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="${base}assets/fonts/sans.woff2" crossorigin>
  ${home ? '' : `<script>try{document.documentElement.dataset.theme=localStorage.getItem('vitepress-theme-appearance')||'dark'}catch{}</script>`}
  <link rel="stylesheet" href="${base}assets/common.css">
  <link rel="stylesheet" href="${base}assets/${mode}.css">
  <script type="module" src="${base}assets/common.js"></script>
  <script type="module" src="${base}assets/${mode}.js"></script>
</head>
<body>
  ${process.argv.includes('--dev') ? `<script>new EventSource('${base}__reload').onmessage=()=>location.reload()</script>` : ''}
  ${header(home)}
  ${content}
  ${drawer('menu', '手册目录', `<a href="${base}#outcomes">项目成果</a>${directory(key)}<a href="${source}">GitHub ${icon('diagonal')}</a>`)}
  <dialog id="finder" aria-label="搜索手册">
    <div class="query">${icon('search')}<input type="search" placeholder="搜导师邮件、PRP、答辩…" aria-label="搜索手册" autocomplete="off" autofocus>
      <button data-close aria-label="关闭搜索">${icon('close')}</button></div>
    <div class="results" aria-live="polite"></div>
  </dialog>
</body>
</html>`
}

export function reader(page) {
  const group = sections.find(s => s.pages.some(p => p.key === page.key))
  const index = pages.findIndex(p => p.key === page.key)
  const turn = (p, label) => p ? `<a href="${link(p.key)}"><small>${label}</small>${p.label}</a>` : '<span></span>'
  const toc = page.toc.map(h => `<a class="level-${h.level}" href="#${escape(h.id)}">${escape(h.text)}</a>`).join('')
  const steps = shortcuts[page.key]
  const jumps = steps && `<nav class="steps" aria-label="常用内容">${steps.map(([label, id]) =>
    `<a href="#${id}">${label}${icon('down')}</a>`).join('')}</nav>`

  return layout({ ...page, content: `
    <div class="reading-progress"></div>
    <div class="mobile-bar">
      <button data-open="menu">${icon('book')} 手册目录</button>
      <button data-open="outline">${icon('contents')} 本页目录</button>
    </div>
    <main id="main" class="columns">
      <nav class="sidebar" aria-label="手册目录">${directory(page.key)}</nav>
      <article>
        <div class="breadcrumb"><a href="${base}">手册</a><span>/</span>${group.label}</div>
        <div class="prose" data-page="${page.key}">${jumps ? page.html.replace('</h1>', '</h1>' + jumps) : page.html}</div>
        <footer>
          <div class="edit"><a href="${repo}/edit/${branch}/${encodeURI(page.file)}.md" target="_blank" rel="noopener">在 GitHub 上编辑此页 ${icon('diagonal')}</a>
            ${page.updated ? `<span>更新于 ${escape(page.updated)}</span>` : ''}</div>
          <nav class="turn">${turn(pages[index - 1], '上一篇')}${turn(pages[index + 1], '下一篇')}</nav>
          <p>由上海交通大学校团委科创协会维护${page.key === 'overview' ? ' · 页面设计与内容经 AI 辅助润色' : ''}</p>
        </footer>
      </article>
      <nav class="outline" aria-label="本页目录"><h3>本页目录</h3>${toc}</nav>
    </main>
    ${drawer('outline', '本页目录', toc)}` })
}
