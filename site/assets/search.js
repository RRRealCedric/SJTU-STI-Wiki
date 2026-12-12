// A section named in a query should outrank its parent and passing mentions.
export function searchRecords(records, query) {
  const q = query.trim().toLowerCase()
  if (!q) return records.filter(row => row.first)
  const words = q.split(/\s+/)
  const matches = []
  for (const row of records) {
    const title = row.title.toLowerCase()
    const text = row.text.toLowerCase()
    const aliases = row.keywords.map(word => word.toLowerCase())
    const detail = row.detail?.toLowerCase() || ''
    const all = [title, ...aliases, detail, row.page.toLowerCase(), text].join(' ')
    if (!words.every(word => all.includes(word))) continue
    const score = (title === q ? 60 : title.startsWith(q) ? 35 : title.includes(q) ? 26 : 0)
      + (aliases.includes(q) ? 68 : aliases.some(alias => alias.includes(q)) ? 12 : 0)
      + (detail.includes(q) ? 10 : 0) + (text.includes(q) ? 6 : 0) + (row.first ? 3 : 0)
    matches.push({ ...row, score, start: Math.max(0, text.indexOf(words[0]) - 12) })
  }
  return matches.sort((a,b) => b.score - a.score).slice(0,40)
}
