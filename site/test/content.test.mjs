import test from 'node:test'
import assert from 'node:assert/strict'
import { base, pages, paths, preface, oldAnchors, link, shortcuts, sectionAliases, quickTemplates, templateNames } from '../catalog.mjs'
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

test('the README lists the three guides independently of homepage wording', () => {
  const readme = article(pages.find(p => p.key === 'readme')).html
  const entries = [...readme.matchAll(/<li><a href="([^"]+)">[^<]+<\/a><\/li>/g)].map(m => m[1])
  for (const p of paths) assert.ok(entries.includes(link(p.key)))
})

test('links and search use published pages and current destinations', () => {
  const docs = pages.map(article)
  const routes = new Set([base, ...pages.map(p => link(p.key))])
  const check = href => {
    if (!href.startsWith(base)) return
    assert.ok(routes.has(decodeURI(href.split('#')[0])), href)
    assert.doesNotMatch(href, /#(?:six-principles|outcomes)$/)
  }
  for (const html of [home(), ...docs.map(reader)]) {
    for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) check(href)
  }
  for (const { href } of docs.flatMap(p => p.records)) check(href)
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
  const email = quickTemplates.quickEmail
  const label = escape(templateNames[email] || email)
  assert.ok(html('research').includes(`href="${link('templates',email)}">${label}</a>`))
  assert.ok(html('templates').includes(`id="${email}">${label}</h2>`))
  assert.match(html('templates'),/id="mvp-验证卡"/)
  assert.ok(html('outline').includes(`id="${preface.split('#')[1]}"`))
})

test('reader shortcuts land at the promised content', () => {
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
  assert.equal(first(quickTemplates.quickRecord), link('templates',quickTemplates.quickRecord))
  assert.equal(first('项目成果'), link('overview','项目成果'))
  for (const term of Object.values(sectionAliases.outline).flat()) assert.equal(first(term), preface)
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
  for (const name of [...Object.values(quickTemplates), '导师面谈记录', '文献阅读卡', '招募队友', '答辩演练记录', '概念验证计划', '项目交接单']) {
    assert.ok(copyable.includes(name))
  }
  for (const content of [html, detail]) assert.ok(content.includes(copyable.length + ' 份'))
})
