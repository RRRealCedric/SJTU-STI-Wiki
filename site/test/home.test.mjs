import test from 'node:test'
import assert from 'node:assert/strict'
import { home } from '../home.mjs'
import { readNote, escape } from '../markdown.mjs'
import { paths, tools, link, preface, quickTemplates, homeLinks } from '../catalog.mjs'

const { data } = readNote('index')
const hrefs = html => [...html.matchAll(/<a [^>]*?href="([^"]+)"/g)].map(m => m[1])
const scenes = html => [...html.matchAll(/<section id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)]

test('the four scenes and the scroll controls share anchors, labels and timings', () => {
  const html = home()
  const ids = scenes(html).map(m => m[1])
  assert.deepEqual(ids, ['top', 'principles', 'paths', 'home-links-title'])
  const stops = [...html.matchAll(/<a aria-label="([^"]+)" title="([^"]+)" href="#([^"]+)"/g)]
  const labels = [data.homeLabel, data.principlesTitle, data.guidesTitle, data.resourcesTitle]
  assert.deepEqual(stops.map(m => m.slice(1)), ids.map((id, i) => [escape(labels[i]), escape(labels[i]), id]))
  assert.deepEqual([...html.matchAll(/--stop:([.\d]+)/g)].map(m => Number(m[1])), [0, 2.45, 10.75, 18])
  assert.ok(html.includes(`data-back="${escape(data.backToTop)}"`))
  assert.ok(html.includes(`aria-label="${escape(data.pauseAnimation)}" data-play="${escape(data.playAnimation)}"`))
  assert.doesNotMatch(html, /<video\b|(?:src|href)="[^"]+\.(?:mp4|webp)"/)
})

test('copy edits preserve every destination, including the six template bookmarks', () => {
  // Use distinct text for each field so duplicated labels cannot hide a wrong binding.
  const copy = { ...data }
  for (const key of Object.keys(copy)) {
    if (key === 'layout') continue
    const sample = `${key} <em>&"'`
    copy[key] = Array.isArray(data[key]) ? data[key].map((_, i) => sample + i) : sample
  }
  const html = home(copy)
  assert.deepEqual(hrefs(html), hrefs(home()))
  assert.doesNotMatch(html, /<em>/)
  const [hero, principles, guides, resources] = scenes(html).map(m => m[2])
  assert.ok(hero.includes(copy.headline.map(line => `<span>${escape(line)}</span>`).join(' ')))
  assert.ok(hero.includes(copy.intro.map(escape).join('<br>')))
  assert.deepEqual(hrefs(hero), ['#paths', '#home-links-title'])
  assert.deepEqual(hrefs(principles), [preface])
  assert.doesNotMatch(principles, /<h2|<small/)
  for (const [word, question] of [copy.principle1, copy.principle2, copy.principle3]) {
    assert.ok(principles.includes(`<dt>${escape(word)}</dt><dd>${escape(question)}</dd>`))
  }
  assert.deepEqual(hrefs(guides), [...paths.map(p => link(p.key)), homeLinks.casesLink])
  const quick = Object.entries(quickTemplates)
  assert.equal(quick.length, 6)
  assert.deepEqual(hrefs(resources), [link('overview'), ...tools.map(p => link(p.key)),
    ...quick.map(([, anchor]) => link('templates', anchor)), homeLinks.readme])
  for (const [key, anchor] of quick) {
    assert.ok(resources.includes(`href="${link('templates', anchor)}">${escape(copy[key])}</a>`))
  }
  for (const [section, pages] of [[guides, paths], [resources, tools]]) {
    const labels = [...section.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1])
    assert.deepEqual(labels, pages.map(p => escape(copy[p.key])))
    assert.doesNotMatch(section, /<small|<p\b/)
  }
  for (const [section, fields] of [
    [hero, ['title', 'primaryButton', 'secondaryButton']],
    [principles, ['prefaceLink']],
    [guides, ['guidesTitle', 'casesLink']],
    [resources, ['resourcesTitle', 'overview', 'quickTitle', 'credit', 'readme']],
    [html, ['progressLabel', 'homeLabel', 'principlesTitle', 'backToTop', 'playAnimation', 'pauseAnimation',
      'prefaceNav', 'titleTemplate', 'searchLabel', 'searchPlaceholder', 'closeSearch', 'menuTitle', 'openMenu',
      'closeMenu', 'navLabel', 'skipLink', 'githubLabel', 'githubLink']],
  ]) {
    for (const key of fields) assert.ok(section.includes(escape(copy[key])), key)
  }
})

test('incomplete properties point to the affected field in index.md', () => {
  assert.throws(() => home({ ...data, headline: data.headline[0] }), /index\.md.*headline/)
  assert.throws(() => home({ ...data, principle2: [] }), /index\.md.*principle2/)
  assert.throws(() => home({ ...data, quickEmail: ' ' }), /index\.md.*quickEmail/)
})
