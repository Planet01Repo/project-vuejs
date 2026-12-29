import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildRestaurantJsonLd,
  buildHomePrerenderHtml,
  buildCheckoutPrerenderHtml,
  buildPolicyPrerenderHtml,
  POLICY_PAGES,
  applyHead,
  injectAppPrerender
} from './prerenderShared.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const distDir = path.join(root, 'dist')
const configPath = path.join(root, 'public', 'montaro-config.json')

if (!fs.existsSync(distDir)) {
  console.error('Run vite build first — dist/ not found')
  process.exit(1)
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
const site = config.site || {}
const seo = config.seo || {}
const indexPath = path.join(distDir, 'index.html')
const baseHtml = fs.readFileSync(indexPath, 'utf8')
const jsonLd = buildRestaurantJsonLd(config)

let homeHtml = applyHead(baseHtml, {
  title: seo.title,
  description: seo.description,
  robots: 'index, follow',
  canonical: seo.canonical || `${site.siteUrl}/`,
  ogTitle: seo.ogTitle || seo.title,
  jsonLd
})
homeHtml = injectAppPrerender(homeHtml, buildHomePrerenderHtml(config))
fs.writeFileSync(indexPath, homeHtml, 'utf8')

const checkoutCanonical = `${(site.siteUrl || '').replace(/\/?$/, '')}/checkout`
let checkoutHtml = applyHead(baseHtml, {
  title: 'Checkout | Montaro Pizza Naya Nazimabad',
  description: `Checkout for Montaro pizza delivery in ${site.deliveryArea || 'Naya Nazimabad'}.`,
  robots: 'noindex, nofollow',
  canonical: checkoutCanonical,
  ogTitle: 'Checkout | Montaro Pizza',
  jsonLd: null
})
checkoutHtml = injectAppPrerender(checkoutHtml, buildCheckoutPrerenderHtml())
const checkoutDir = path.join(distDir, 'checkout')
fs.mkdirSync(checkoutDir, { recursive: true })
fs.writeFileSync(path.join(checkoutDir, 'index.html'), checkoutHtml, 'utf8')

for (const page of POLICY_PAGES) {
  const canonical = `${(site.siteUrl || '').replace(/\/?$/, '')}/${page.dir}`
  let pageHtml = applyHead(baseHtml, {
    title: page.title,
    description: `${page.heading} — ${site.name} pizza delivery in Naya Nazimabad, Karachi.`,
    robots: 'index, follow',
    canonical,
    ogTitle: page.title,
    jsonLd: null
  })
  pageHtml = injectAppPrerender(pageHtml, buildPolicyPrerenderHtml(page.title, page.heading))
  const pageDir = path.join(distDir, page.dir)
  fs.mkdirSync(pageDir, { recursive: true })
  fs.writeFileSync(path.join(pageDir, 'index.html'), pageHtml, 'utf8')
}

console.log('Prerender: dist/index.html, dist/checkout/index.html, and policy pages inside #app')