import { readNote, escape } from './markdown.mjs'

// Plain text and flat lists can be edited in Obsidian's Properties view.
const index = readNote('index').data

export function homeCopy(data = index) {
  function text(key, value) {
    if (typeof value !== 'string' || !value.trim()) {
      throw Error(`index.md 的 ${key} 需要填写文字`)
    }
    return escape(value)
  }

  function lines(key) {
    const values = data[key]
    if (!Array.isArray(values) || !values.length) {
      throw Error(`index.md 的 ${key} 需要用列表填写`)
    }
    return values.map((value, i) => text(`${key}[${i + 1}]`, value))
  }

  function pair(key) {
    const values = lines(key)
    if (values.length !== 2) {
      throw Error(`index.md 的 ${key} 需要两个列表项`)
    }
    return values
  }

  return { field: key => text(key, data[key]), lines, pair }
}

// The shared header and the old bookmark page use the same labels as the home.
export const siteField = homeCopy().field
