import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configPath = path.join(root, 'public', 'montaro-config.json')
const distConfigPath = path.join(root, 'dist', 'montaro-config.json')
const indexPath = path.join(root, 'index.html')
const distIndexPath = path.join(root, 'dist', 'index.html')
const imagesDir = path.join(root, 'public', 'images')
const ordersPath = path.join(root, 'data', 'orders.json')

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'montaro'
const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString() || '{}'
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

function checkAuth(req) {
  const pwd = req.headers['x-admin-password']
  return pwd && pwd === ADMIN_PASSWORD
}

async function readOrders() {
  try {
    const parsed = JSON.parse(await fs.readFile(ordersPath, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function saveOrders(orders) {
  await fs.mkdir(path.dirname(ordersPath), { recursive: true })
  await fs.writeFile(ordersPath, JSON.stringify(orders, null, 2) + '\n', 'utf8')
}

function publicOrder(order) {
  if (!order) return null
  return {
    id: order.id,
    placedAt: order.placedAt,
    status: order.status,
    statusLabel: statusLabel(order.status),
    customer: {
      name: order.customer?.name || '',
      phone: order.customer?.phone || '',
      address: order.customer?.address || '',
      mapUrl: order.customer?.mapUrl || ''
    },
    lines: order.lines || [],
    subtotal: order.subtotal || 0,
    payment: order.payment || 'Cash on Delivery',
    history: order.history || []
  }
}

function statusLabel(status) {
  return String(status || 'pending')
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

async function writeLiveConfig(body) {
  const json = JSON.stringify(body, null, 2) + '\n'
  await fs.writeFile(configPath, json, 'utf8')
  try {
    await fs.mkdir(path.dirname(distConfigPath), { recursive: true })
    await fs.writeFile(distConfigPath, json, 'utf8')
  } catch {}
}

async function patchIndexHtml(html, config) {
  const seo = config.seo || {}
  const site = config.site || {}

  const replacements = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.title || 'Montaro')}</title>`],
    [
      /<meta name="description" content="[^"]*"/,
      `<meta name="description" content="${escapeAttr(seo.description || '')}"`
    ],
    [/<meta name="theme-color" content="[^"]*"/, `<meta name="theme-color" content="${escapeAttr(seo.themeColor || '#1B4332')}"`],
    [/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${escapeAttr(seo.canonical || site.siteUrl || '')}"`],
    [
      /<meta property="og:title" content="[^"]*"/,
      `<meta property="og:title" content="${escapeAttr(seo.ogTitle || seo.title || '')}"`
    ],
    [
      /<meta property="og:description" content="[^"]*"/,
      `<meta property="og:description" content="${escapeAttr(seo.ogDescription || seo.description || '')}"`
    ],
    [
      /<meta property="og:image" content="[^"]*"/,
      `<meta property="og:image" content="${escapeAttr(seo.ogImage || '')}"`
    ],
    [
      /<meta name="twitter:title" content="[^"]*"/,
      `<meta name="twitter:title" content="${escapeAttr(seo.twitterTitle || seo.ogTitle || '')}"`
    ],
    [
      /<meta name="twitter:description" content="[^"]*"/,
      `<meta name="twitter:description" content="${escapeAttr(seo.twitterDescription || seo.ogDescription || '')}"`
    ],
    [
      /<meta name="twitter:image" content="[^"]*"/,
      `<meta name="twitter:image" content="${escapeAttr(seo.ogImage || '')}"`
    ]
  ]

  for (const [re, replacement] of replacements) {
    if (re.test(html)) html = html.replace(re, replacement)
  }

  const ld = buildJsonLd(config)
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${ld}\n    </script>`)
  return html
}

async function syncSeoToIndex(config) {
  let html = await fs.readFile(indexPath, 'utf8')
  html = await patchIndexHtml(html, config)
  await fs.writeFile(indexPath, html, 'utf8')
  try {
    const distHtml = await fs.readFile(distIndexPath, 'utf8')
    await fs.writeFile(distIndexPath, await patchIndexHtml(distHtml, config), 'utf8')
  } catch {}
}

async function runPrerenderInject() {
  const script = path.join(root, 'scripts', 'inject-static-html.mjs')
  try {
    await fs.access(script)
    const { spawn } = await import('node:child_process')
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [script], { cwd: root, stdio: 'inherit' })
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('Prerender failed'))))
    })
  } catch {}
}

function buildJsonLd(config) {
  const site = config.site || {}
  const seo = config.seo || {}
  const business = config.business || {}
  const seen = new Set()
  const items = []
  for (const item of [
    ...(config.popularItems || []),
    ...(config.categories || []).flatMap((c) => (c.comingSoon ? [] : c.items || []))
  ]) {
    if (!item) continue
    const key = item.productCode || item.name
    if (seen.has(key)) continue
    seen.add(key)
    items.push({
      '@type': 'MenuItem',
      name: item.name,
      offers: { '@type': 'Offer', price: String(item.price), priceCurrency: 'PKR' }
    })
  }
  const baseUrl = (seo.canonical || site.siteUrl || '').replace(/\/?$/, '/')
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${baseUrl}#restaurant`,
    name: site.name || 'Montaro',
    description: business.kitchenDescription || seo.description,
    url: seo.canonical || site.siteUrl,
    image: seo.ogImage,
    telephone: site.phoneTel || site.phone,
    servesCuisine: 'Pizza',
    priceRange: business.priceRange || 'Rs 500 - Rs 1400',
    currenciesAccepted: 'PKR',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Naya Nazimabad, Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK'
    },
    areaServed: { '@type': 'Place', name: site.deliveryArea || 'Naya Nazimabad, Karachi' },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: business.opensAt || '18:00',
      closes: business.closesAt || '23:00'
    },
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: { '@type': 'MenuSection', name: 'Pizza', hasMenuItem: items }
    }
  }
  return JSON.stringify(payload, null, 8)
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function adminMiddleware() {
  return async (req, res, next) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname

      if (pathname === '/api/orders' && req.method === 'POST') {
        const body = await readBody(req)
        const now = new Date().toISOString()
        const order = {
          ...body,
          id: body.id || `MT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
          placedAt: body.placedAt || now,
          status: 'pending',
          history: [{ status: 'pending', at: now, note: 'Order received' }]
        }
        const orders = await readOrders()
        orders.unshift(order)
        await saveOrders(orders)
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, order: publicOrder(order) }))
        return
      }

      if (pathname.startsWith('/api/orders/') && req.method === 'GET') {
        const id = decodeURIComponent(pathname.replace('/api/orders/', ''))
        const orders = await readOrders()
        const order = orders.find((entry) => entry.id === id)
        if (!order) {
          res.statusCode = 404
          res.end(JSON.stringify({ message: 'Order not found' }))
          return
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(publicOrder(order)))
        return
      }

      if (pathname === '/api/admin/orders' && req.method === 'GET') {
        if (!checkAuth(req)) {
          res.statusCode = 401
          res.end(JSON.stringify({ message: 'Unauthorized' }))
          return
        }
        const orders = await readOrders()
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ statuses: ORDER_STATUSES, orders }))
        return
      }

      if (pathname.match(/^\/api\/admin\/orders\/[^/]+\/status$/) && req.method === 'PATCH') {
        if (!checkAuth(req)) {
          res.statusCode = 401
          res.end(JSON.stringify({ message: 'Unauthorized' }))
          return
        }
        const id = decodeURIComponent(pathname.split('/')[4])
        const body = await readBody(req)
        if (!ORDER_STATUSES.includes(body.status)) {
          res.statusCode = 400
          res.end(JSON.stringify({ message: 'Invalid status' }))
          return
        }
        const orders = await readOrders()
        const order = orders.find((entry) => entry.id === id)
        if (!order) {
          res.statusCode = 404
          res.end(JSON.stringify({ message: 'Order not found' }))
          return
        }
        order.status = body.status
        order.history = order.history || []
        order.history.unshift({ status: body.status, at: new Date().toISOString(), note: body.note || statusLabel(body.status) })
        await saveOrders(orders)
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, order }))
        return
      }

      if (pathname === '/api/admin/login' && req.method === 'POST') {
        const body = await readBody(req)
        if (body.password === ADMIN_PASSWORD) {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true }))
        } else {
          res.statusCode = 401
          res.end(JSON.stringify({ message: 'Wrong password' }))
        }
        return
      }

      if (pathname === '/api/admin/config' && req.method === 'GET') {
        const raw = await fs.readFile(configPath, 'utf8')
        res.setHeader('Content-Type', 'application/json')
        res.end(raw)
        return
      }

      if (pathname === '/api/admin/config' && req.method === 'PUT') {
        if (!checkAuth(req)) {
          res.statusCode = 401
          res.end(JSON.stringify({ message: 'Unauthorized' }))
          return
        }
        const body = await readBody(req)
        await writeLiveConfig(body)
        await syncSeoToIndex(body)
        await runPrerenderInject()
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            ok: true,
            message: 'Saved. Config, SEO, and live montaro-config.json updated.'
          })
        )
        return
      }

      if (pathname === '/api/admin/upload' && req.method === 'POST') {
        if (!checkAuth(req)) {
          res.statusCode = 401
          res.end(JSON.stringify({ message: 'Unauthorized' }))
          return
        }
        const body = await readBody(req)
        const safe = String(body.filename || 'upload.png').replace(/[^a-zA-Z0-9._-]/g, '-')
        const b64 = String(body.dataBase64 || '').replace(/^data:[^;]+;base64,/, '')
        if (!b64) {
          res.statusCode = 400
          res.end(JSON.stringify({ message: 'Missing dataBase64' }))
          return
        }
        await fs.mkdir(imagesDir, { recursive: true })
        const imageFile = path.join(imagesDir, safe)
        await fs.writeFile(imageFile, Buffer.from(b64, 'base64'))
        try {
          const distImages = path.join(root, 'dist', 'images')
          await fs.mkdir(distImages, { recursive: true })
          await fs.copyFile(imageFile, path.join(distImages, safe))
        } catch {}
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ url: `/images/${safe}` }))
        return
      }

      next()
    } catch (e) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ message: e.message || 'Server error' }))
    }
  }
}

export function adminApiPlugin() {
  const mw = adminMiddleware()
  return {
    name: 'montaro-admin-api',
    configureServer(server) {
      server.middlewares.use(mw)
    },
    configurePreviewServer(server) {
      server.middlewares.use(mw)
    }
  }
}