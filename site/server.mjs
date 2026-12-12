import { createServer } from 'node:http'
import { readFileSync, watch } from 'node:fs'
import { execFileSync } from 'node:child_process'
import sirv from 'sirv'
import { base, pages } from './catalog.mjs'

const dev = process.argv.includes('--dev')
const port = Number(process.env.PORT || (dev ? 5173 : 4173))
const host = '127.0.0.1'
const clients = new Set()
const serve = sirv('dist', { dev: true, extensions: ['html'] })

if (dev) {
  const build = () => execFileSync(process.execPath, ['site/build.mjs', '--dev'], { stdio: 'inherit' })
  build()
  let timer
  const notes = new Set(['index.md', ...pages.map(p => p.file + '.md')])
  for (const dir of ['.', 'draft', 'site', 'site/assets']) {
    watch(dir, (_, file) => {
      if (!dir.startsWith('site') && !notes.has(dir === '.' ? file : dir + '/' + file)) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        try {
          build()
          clients.forEach(res => res.write('data: reload\n\n'))
        } catch { /* Build errors are already printed. Keep watching for fixes. */ }
      }, 120)
    })
  }
}

createServer((req, res) => {
  if (!req.url.startsWith(base)) {
    res.writeHead(302, { location: base }).end()
    return
  }
  req.url = '/' + req.url.slice(base.length)
  if (dev && req.url === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.write(': ready\n\n')
    clients.add(res)
    req.on('close', () => clients.delete(res))
    return
  }
  serve(req, res, () => {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync('dist/404.html'))
  })
}).listen(port, host, () => console.log(`http://${host}:${port}${base}`))
