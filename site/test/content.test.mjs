import test from 'node:test'
import assert from 'node:assert/strict'
import { base, pages, paths, tools, compare, link, shortcuts } from '../catalog.mjs'
import { article, readNote } from '../markdown.mjs'
import { home } from '../home.mjs'
import { reader } from '../layout.mjs'
import { searchRecords } from '../assets/search.js'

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
  assert.match(html('start'),/工具与模板库#路径选择卡">方向自查表/)
  assert.match(html('research'),/工具与模板库#导师联系邮件骨架">导师邮件模板/)
  assert.match(html('templates'),/id="导师联系邮件骨架">导师邮件模板/)
  assert.match(html('templates'),/id="mvp-验证卡"/)
  assert.match(html('outline'),/id="_00-发刊词-为什么我们需要一份科创生存手册"/)
})

test('the two home actions, comparison and shortcuts land at the promised content', () => {
  const html = home()
  assert.match(html, /href="#paths">查看入门指南/)
  assert.match(html, /href="#home-links-title">[^<]*<svg.*资源与模板/)
  assert.ok(html.includes(`href="${compare}">还没想好？比较三个方向`))
  for (const page of pages.filter(p => shortcuts[p.key])) {
    const doc = article(page)
    const output = reader(doc)
    for (const [label, id] of shortcuts[page.key]) {
      assert.ok(output.includes(`href="#${id}">${label}<svg`))
      assert.ok(doc.toc.some(item => item.id === id))
    }
  }
})

test('search distinguishes broad guide topics from specific tasks, including legacy names', () => {
  const records = pages.flatMap(p => article(p).records)
  const first = term => searchRecords(records, term)[0].href
  assert.equal(searchRecords(records, '').length, pages.length)
  for (const [term, key] of [['科研','research'], ['创赛','competition'], ['创业','startup']]) {
    assert.ok(first(term).startsWith(link(key) + '#'))
  }
  assert.equal(first('导师邮件'), link('templates','导师联系邮件骨架'))
  assert.equal(first('导师联系邮件骨架'), first('导师邮件'))
  assert.equal(first('答辩'), link('templates','答辩问题库'))
  assert.equal(first('找导师'), link('research','_3-入场-方向、导师与课题'))
  assert.equal(first('prp'), link('map','本科生研究计划-prp-管理平台'))
  for (const [term, id] of [
    ['大创', '大学生创新实践计划'], ['暑期见习', '暑期本科生科研见习'],
    ['君政', '䇹政项目'], ['交我算', '设备、加工与算力'],
    ['美赛', '其他赛事'], ['概念验证', '学生概念验证项目'],
  ]) assert.equal(first(term), link('map', id))
})

test('the advertised template count matches the copyable sections', () => {
  const { toc, html } = article(pages.find(p => p.key === 'templates'))
  const ids = toc.filter(h => h.level === 2).map(h => h.id)
  const copyable = ids.slice(ids.indexOf('核心问题') + 1, ids.indexOf('内容贡献检查'))
  for (const name of ['导师面谈记录', '文献阅读卡', '招募队友', '答辩演练记录', '概念验证计划', '项目交接单']) {
    assert.ok(copyable.includes(name))
  }
  for (const content of [html, home()]) assert.ok(content.includes(copyable.length + ' 份'))
})
