import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { base, origin, pages } from './catalog.mjs'
import { article } from './markdown.mjs'
import { layout, reader } from './layout.mjs'
import { home } from './home.mjs'
import { siteField } from './home-copy.mjs'
import { mark } from './icons.mjs'

const docs = pages.map(article)
const routes = new Map([['', home()], ...docs.map(doc => [doc.file, reader(doc)])])

// Check all generated links, including the quick links and section anchors.
const ids = new Map()
for (const [path, html] of routes) {
  ids.set(path, new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1])))
}
let count = 0
for (const [path, html] of routes) {
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]*)"/g)) {
    const url = new URL(href, origin + base + path)
    if (url.origin !== origin) continue
    const name = decodeURI(url.pathname).slice(base.length)
    const id = decodeURIComponent(url.hash.slice(1))
    if (!url.pathname.startsWith(base) || !ids.has(name) || (id && !ids.get(name).has(id))) {
      throw Error(`${path || 'index'}: broken link to ${href}`)
    }
    count++
  }
}

function emit(file, content) {
  mkdirSync(dirname('dist/' + file), { recursive: true })
  writeFileSync('dist/' + file, content)
}

rmSync('dist', { recursive: true, force: true })
for (const [name, html] of routes) emit((name || 'index') + '.html', html)
// Keep bookmarks to the retired self-check pointing at the handbook's principles.
const principles = base + '#principles'
emit('draft/开始之前：我是否需要做科创.html', `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>${siteField('principlesTitle')} · ${siteField('titleTemplate')}</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${origin}${principles}">
<meta http-equiv="refresh" content="0;url=${principles}"></head>
<body><a href="${principles}">${siteField('principlesTitle')}</a></body></html>`)
emit('404.html', layout({ file: '404', title: '页面未找到', content: `<main id="main" class="missing"><h1>页面未找到</h1><a href="${base}">回到首页</a></main>` }))
emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...routes.keys()].map(path =>
  `<url><loc>${origin}${base}${encodeURI(path)}</loc></url>`).join('\n')}</urlset>`)
emit('search.json', JSON.stringify(docs.flatMap(doc => doc.records)))
cpSync('site/assets', 'dist/assets', { recursive: true })
emit('assets/loop.svg', mark)
const fontDir = 'node_modules/@fontsource-variable/newsreader'
for (const style of ['normal', 'italic']) {
  cpSync(`${fontDir}/files/newsreader-latin-wght-${style}.woff2`, `dist/assets/fonts/newsreader-${style}.woff2`)
}
cpSync(`${fontDir}/LICENSE`, 'dist/assets/fonts/newsreader-LICENSE.txt')
console.log(`${routes.size} pages · ${count} internal links checked`)
