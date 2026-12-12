import test from 'node:test'
import assert from 'node:assert/strict'
import { base, pages, paths, tools } from '../catalog.mjs'
import { article, readNote } from '../markdown.mjs'
import { home } from '../home.mjs'

test('catalog and search share the same public routes and section IDs', () => {
  for (const key of ['file','key']) assert.equal(new Set(pages.map(p => p[key])).size,pages.length)
  for (const page of pages) {
    const { records, html } = article(page)
    assert.equal(records.filter(r => r.first).length, 1)
    const anchors = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1]))
    for (const { href } of records) {
      const [path, id] = href.split('#')
      assert.equal(path,base + page.file)
      assert.ok(anchors.has(id))
    }
  }
  assert.throws(() => readNote('../outside'),/Outside public/)
  assert.throws(() => readNote('internal/example'),/Outside public/)
})

test('home keeps the old section links and direct routes without video', () => {
  const html = home()
  for (const id of ['six-principles','paths','home-links-title']) assert.ok(html.includes(`id="${id}"`))
  for (const { file } of [...paths,...tools]) assert.ok(html.includes(`href="${base}${file}"`))
  assert.doesNotMatch(html,/<video|\.mp4|\.webp/)
})

test('wiki links retain section fragments and VitePress-era numeric IDs', () => {
  const html = key => article(pages.find(p => p.key === key)).html
  assert.match(html('start'),/工具与模板库#路径选择卡/)
  assert.match(html('templates'),/id="mvp-验证卡"/)
  assert.match(html('outline'),/id="_00-发刊词-为什么我们需要一份科创生存手册"/)
})
