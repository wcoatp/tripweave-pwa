import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('../dist/', import.meta.url)
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.md': 'text/markdown'
}
export async function serve(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (path === '/tripweave-pwa') {
      return res.writeHead(308, { Location: '/tripweave-pwa/' }).end()
    }
    const file = (path.endsWith('/') ? path + 'index.html' : path).replace(/^\/(?:tripweave-pwa\/)?/, '') || 'index.html'
    if (!file.split('/').every(part => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(part))) {
      return res.writeHead(404).end()
    }
    const bytes = await readFile(new URL(file, root))
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'text/plain',
      'Content-Length': bytes.length
    })
    res.end(req.method === 'HEAD' ? undefined : bytes)
  } catch {
    res.writeHead(404).end('Not found')
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (!existsSync(new URL('index.html', root))) throw new Error('Run npm run build first.')
  const server = createServer(serve)
  server.on('error', error => {
    console.error('Preview unavailable. ' + error.message)
    process.exitCode = 1
  })
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
    console.log('TripWeave preview http://127.0.0.1:' + server.address().port + '/')
  })
}
