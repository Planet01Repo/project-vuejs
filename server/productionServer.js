/**
 * Production: serves dist/ + Montaro admin/order APIs.
 * Usage: npm run build && npm start
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { adminMiddleware } from './adminApiPlugin.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const port = Number(process.env.PORT || 8080)

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
}

function safePath(dist, urlPath) {
  const rel = decodeURIComponent(urlPath.split('?')[0])
  const normalized = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '')
  const full = path.join(dist, normalized)
  if (!full.startsWith(dist)) return null
  return full
}

function resolveStatic(urlPath) {
  const pathname = urlPath.split('?')[0] || '/'
  let file = safePath(distDir, pathname.replace(/^\//, ''))
  if (file && fs.existsSync(file) && fs.statSync(file).isFile()) return file

  const withIndex =
    pathname.endsWith('/') || !path.extname(pathname)
      ? safePath(distDir, `${pathname.replace(/^\//, '').replace(/\/?$/, '')}/index.html`)
      : null
  if (withIndex && fs.existsSync(withIndex)) return withIndex

  if (pathname.startsWith('/assets/') || pathname.startsWith('/images/')) return null
  return path.join(distDir, 'index.html')
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase()
  res.setHeader('Content-Type', mime[ext] || 'application/octet-stream')
  fs.createReadStream(filePath).pipe(res)
}

const api = adminMiddleware()

const server = http.createServer((req, res) => {
  api(req, res, () => {
    const file = resolveStatic(req.url || '/')
    if (!file || !fs.existsSync(file)) {
      res.statusCode = 404
      res.end('Not found')
      return
    }
    serveFile(res, file)
  })
})

if (!fs.existsSync(distDir)) {
  console.error('Missing dist/. Run: npm run build')
  process.exit(1)
}

server.listen(port, '0.0.0.0', () => {
  console.log(`Montaro site + admin: http://localhost:${port}/`)
  console.log(`Admin panel: http://localhost:${port}/admin`)
})