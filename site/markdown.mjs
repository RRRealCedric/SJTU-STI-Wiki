import { readFileSync } from 'node:fs'
import { basename, posix } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { base, pages, titles, headings as sectionNames, sectionAliases, oldAnchors, shortcuts } from './catalog.mjs'

const md = new MarkdownIt({ linkify: true })
export const escape = md.utils.escapeHtml
const notes = new Map(pages.map(page => [basename(page.file), page]))

export function readNote(file) {
  if (!/^(?:draft\/)?[^./\\][^/\\]*$/.test(file) || file === 'CollaborationSys_plan') {
    throw Error(`Outside public note directories: ${file}`)
  }
  const raw = readFileSync(file + '.md', 'utf8').replace(/\r\n/g, '\n')
  const header = raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  const data = header ? parse(header[1]) : {}
  if (data.sensitivity && data.sensitivity !== 'public') throw Error(`Not public: ${file}`)
  return { data, body: raw.slice(header?.[0].length ?? 0) }
}

// Match existing links, including numeric headings in the outline.
function slug(text) {
  return text.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~，。！？；：“”‘’（）【】\s]+/g, '-')
    .replace(/-+/g, '-').replace(/^-|-$/g, '').replace(/^(\d)/, '_$1').toLowerCase()
}

md.inline.ruler.before('link', 'wikilink', (state, silent) => {
  const start = state.pos
  if (!state.src.startsWith('[[', start)) return false
  const end = state.src.indexOf(']]', start + 2)
  if (end < 0) return false
  const [destination, alias] = state.src.slice(start + 2, end).split('|')
  const [name, heading] = destination.split('#')
  const page = notes.get(name)
  if (!page) throw Error(`${state.env.file}: unknown note [[${destination}]]`)
  if (!silent) {
    const token = state.push('link_open', 'a', 1)
    token.attrSet('href', base + page.file + (heading ? '#' + slug(heading) : ''))
    state.push('text', '', 0).content = alias || sectionNames[page.key]?.[heading] || heading || page.label
    state.push('link_close', 'a', -1)
  }
  state.pos = end + 2
  return true
})

md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>'
md.renderer.rules.table_close = () => '</table></div>'
md.renderer.rules.heading_open = (tokens, i, options, page, renderer) => {
  const previous = oldAnchors[page.key]?.[tokens[i].attrGet('id')] || []
  const bookmarks = [previous].flat().map(id =>
    `<span id="${escape(id)}" class="bookmark" aria-hidden="true"></span>`
  )
  return renderer.renderToken(tokens, i, options) + bookmarks.join('')
}

function prepareLink(token, file) {
  const href = token.attrGet('href')
  if (/^https?:/.test(href)) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  } else if (/\.md(?:#|$)/.test(href)) {
    const path = posix.join(posix.dirname(file), decodeURI(href)).replace(/\.md(?=#|$)/, '')
    token.attrSet('href', base + path)
  }
}

export function article(page) {
  const { data, body } = readNote(page.file)
  const tokens = md.parse(body, page)
  const headings = []
  const ids = new Set()
  const records = []
  for (const [i, token] of tokens.entries()) {
    if (token.type !== 'inline') continue
    for (const child of token.children) {
      if (child.type === 'link_open') prepareLink(child, page.file)
    }
    if (tokens[i - 2]?.type === 'blockquote_open') {
      const first = token.children[0]
      const callout = first?.content.match(/^\[!(\w+)\]\s*/)
      if (callout) {
        tokens[i - 2].attrSet('class', 'note ' + callout[1])
        first.content = first.content.slice(callout[0].length)
      }
    }
    let text = token.children.map(item => item.content).join('').trim()
    const prev = tokens[i - 1]
    if (prev.type === 'heading_open') {
      const level = Number(prev.tag.slice(1))
      const root = slug(text)
      let id = root
      for (let n = 1; ids.has(id); n++) id = root + '-' + n
      ids.add(id)
      prev.attrSet('id', id)
      const label = level === 1 ? titles[page.key] : sectionNames[page.key]?.[text]
      if (label) {
        token.children[0].content = label
        text = label
      }
      if (level <= 3) {
        headings.push({ level, id, text })
        const keyword = shortcuts[page.key]?.find(([, anchor]) => id === anchor)?.[0]
        const keywords = [keyword, label && token.content, ...(sectionAliases[page.key]?.[token.content] || [])].filter(Boolean)
        if (level === 1) keywords.push(page.label, ...(page.aliases || []))
        records.push({ title: text, keywords, page: page.label, first: level === 1,
          detail: level === 1 ? page.detail : undefined, href: base + page.file + '#' + id, text: '' })
      }
    } else if (records.length) {
      records.at(-1).text += text + ' '
    }
  }

  const title = headings[0].text
  const html = md.renderer.render(tokens, md.options, page)
    .replace(/(<blockquote class="note \w+">\s*<p>)([^\n<]+)\n/g, '$1<strong>$2</strong>\n')
  return { ...page, updated: data.updated, title, html, records, toc: headings.slice(1) }
}
