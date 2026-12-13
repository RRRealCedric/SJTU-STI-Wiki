import test from 'node:test'
import assert from 'node:assert/strict'
import { base, pages, paths, tools, preface, oldAnchors, link, shortcuts } from '../catalog.mjs'
import { article, escape, readNote } from '../markdown.mjs'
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

test('the four scroll destinations stay in sync with the homepage', () => {
  const html = home()
  const scenes = [...html.matchAll(/<section id="([^"]+)"/g)].map(m => m[1])
  const stops = [...html.matchAll(/<a aria-label="[^"]+" title="[^"]+" href="#([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(scenes, ['top', 'principles', 'paths', 'home-links-title'])
  assert.deepEqual(stops, scenes)
  assert.doesNotMatch(html,/<video|\.mp4|\.webp/)
})

test('the second scene uses the three editable questions and leads directly to the preface', () => {
  const { data } = readNote('index')
  const scene = home().split('<section id="principles"')[1].split('</section>')[0]
  assert.deepEqual(data.principles.map(([word]) => word), ['自知', '自觉', '自洽'])
  for (const [word, question] of data.principles) {
    assert.ok(question.trim())
    assert.ok(scene.includes(`<dt>${escape(word)}</dt><dd>${escape(question)}</dd>`))
  }
  assert.deepEqual([...scene.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [preface])
  assert.doesNotMatch(scene, /做完能留下什么|项目成果|<h2|<small/)
})

test('homepage and navigation use the same concise guide labels as the README', () => {
  const html = home()
  const readme = article(pages.find(p => p.key === 'readme')).html
  for (const p of [...paths, ...tools]) {
    assert.ok(html.includes(`href="${link(p.key)}"`))
    assert.ok(html.includes(`<strong>${p.label}</strong>`))
    assert.ok(!html.includes(p.detail))
  }
  for (const p of paths) assert.ok(readme.includes(`<li><a href="${link(p.key)}">${p.label}</a></li>`))
})

test('no guidance to select a path remains in visible text, links or search', () => {
  const retired = /开始之前：我是否需要做科创|开始前自查|我适合做科创吗|比较三个方向|方向自查表|路径选择卡|我应该选择哪条路/
  const docs = pages.map(article)
  for (const html of [home(), ...docs.map(reader)]) {
    assert.doesNotMatch(html.replace(/<[^>]*>/g, ''), retired)
    assert.doesNotMatch(html, /href="[^"]*(?:开始之前：我是否需要做科创|six-principles|路径选择卡)"/)
  }
  assert.doesNotMatch(JSON.stringify(docs.flatMap(p => p.records)), retired)
})

test('the overview links to all three outcomes without stray Markdown markers', () => {
  const { html } = article(pages.find(p => p.key === 'overview'))
  const examples = html.split('id="项目成果"')[1].split('<h2')[0]
  for (const p of paths) assert.ok(examples.includes(`href="${link(p.key,'项目成果')}"`))
  assert.doesNotMatch(examples, /\*\*|\[\[|\]\]/)
})

test('wiki links retain section fragments and VitePress-era numeric IDs', () => {
  const html = key => article(pages.find(p => p.key === key)).html
  for (const [key, anchors] of Object.entries(oldAnchors)) {
    const page = html(key)
    for (const [current, previous] of Object.entries(anchors)) {
      assert.ok(page.includes(`id="${current}"`))
      for (const id of [previous].flat()) assert.ok(page.includes(`id="${id}"`))
    }
  }
  assert.match(html('research'),/工具与模板库#导师联系邮件骨架">导师邮件模板/)
  assert.match(html('templates'),/id="导师联系邮件骨架">导师邮件模板/)
  assert.match(html('templates'),/id="mvp-验证卡"/)
  assert.match(html('outline'),/id="_00-发刊词-为什么我们需要一份科创生存手册"/)
})

test('home actions, preface and shortcuts land at the promised content', () => {
  const html = home()
  assert.match(html, /class="pill primary" href="#paths"/)
  assert.match(html, /class="pill secondary" href="#home-links-title"/)
  assert.ok(html.includes(`href="${link('cases', '案例索引')}"`))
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
  assert.equal(first('项目成果记录'), link('templates','项目成果记录'))
  assert.equal(first('项目成果'), link('overview','项目成果'))
  for (const term of ['发刊词', '自知', '自觉', '自洽']) assert.equal(first(term), preface)
  for (const [term, key] of [['科研成果','research'], ['竞赛成果','competition'], ['创业成果','startup']]) {
    assert.equal(first(term), link(key, '项目成果'))
  }
  for (const [term, id] of [
    ['大创', '大学生创新实践计划'], ['暑期见习', '暑期本科生科研见习'],
    ['君政', '䇹政项目'], ['交我算', '设备、加工与算力'],
    ['美赛', '其他赛事'], ['概念验证', '学生概念验证项目'],
  ]) assert.equal(first(term), link('map', id))
})

test('the advertised template count matches the copyable sections', () => {
  const { toc, html, detail } = article(pages.find(p => p.key === 'templates'))
  const ids = toc.filter(h => h.level === 2).map(h => h.id)
  const copyable = ids.slice(ids.indexOf('核心问题') + 1, ids.indexOf('内容贡献检查'))
  for (const name of ['项目成果记录', '导师面谈记录', '文献阅读卡', '招募队友', '答辩演练记录', '概念验证计划', '项目交接单']) {
    assert.ok(copyable.includes(name))
  }
  for (const content of [html, detail]) assert.ok(content.includes(copyable.length + ' 份'))
})
