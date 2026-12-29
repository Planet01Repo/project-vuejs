import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const distDir = path.join(root, 'dist')
const configPath = path.join(root, 'public', 'montaro-config.json')

function uniqueMenuItems(config) {
  const seen = new Set()
  const list = []
  for (const item of [
    ...(config.popularItems || []),
    ...(config.categories || []).flatMap((c) => (c.comingSoon ? [] : c.items || []))
  ]) {
    if (!item) continue
    const key = item.productCode || item.name
    if (seen.has(key)) continue
    seen.add(key)
    list.push(item)
  }
  return list
}

function buildRestaurantJsonLd(config) {
  const site = config.site || {}
  const seo = config.seo || {}
  const business = config.business || {}
  const items = uniqueMenuItems(config).map((item) => ({
    '@type': 'MenuItem',
    name: item.name,
    offers: { '@type': 'Offer', price: String(item.price), priceCurrency: 'PKR' }
  }))
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: site.name || 'Montaro',
    description:
      business.kitchenDescription ||
      'Home-based pizza kitchen delivering chicken tikka pizza in Naya Nazimabad, Karachi.',
    url: seo.canonical || site.siteUrl,
    image: seo.ogImage,
    telephone: site.phoneTel || site.phone,
    servesCuisine: 'Pizza',
    priceRange: business.priceRange || 'Rs 500 - Rs 1400',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Naya Nazimabad, Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK'
    },
    areaServed: { '@type': 'Place', name: site.deliveryArea },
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
}

function buildHomeFallbackHtml(config) {
  const site = config.site || {}
  const business = config.business || {}
  const seo = config.seo || {}
  const items = uniqueMenuItems(config)
  const menuLi = items
    .map((item) => {
      const note =
        item.oldPrice && item.oldPrice > item.price
          ? ` (regular Rs. ${item.oldPrice})`
          : ''
      return `<li>${item.name}: Rs. ${item.price}${note}</li>`
    })
    .join('\n    ')
  const faq = (config.faqs || [])
    .map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`)
    .join('\n  ')
  return `<main id="montaro-static-fallback">
  <h1>${seo.homeH1 || 'Montaro Pizza in Naya Nazimabad, Karachi'}</h1>
  <p>${business.kitchenDescription || ''} ${business.deliveryFeeLabel || 'Free delivery'} in Naya Nazimabad only.</p>
  <h2>Menu and prices</h2>
  <ul>
    ${menuLi}
  </ul>
  <h2>Hours and delivery</h2>
  <p>Open daily ${business.hoursShort || '6 PM to 11 PM'} (Asia/Karachi). Delivery in ${business.deliveryMinutesLabel || site.deliveryMinutesLabel || '45 to 50 minutes'}.</p>
  <h2>How to order</h2>
  <p>Order online, call <a href="tel:${site.phoneTel}">${site.phone}</a>, or <a href="https://wa.me/${site.whatsapp}">WhatsApp Montaro</a>.</p>
  <h2>FAQs</h2>
  ${faq}
</main>`
}

function injectIndex(html, config) {
  const jsonLd = JSON.stringify(buildRestaurantJsonLd(config), null, 2)
  const fallback = buildHomeFallbackHtml(config)
  let out = html
  out = out.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${jsonLd}\n    </script>`
  )
  if (config.seo?.ogImage) {
    out = out.replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${config.seo.ogImage}"`)
    out = out.replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${config.seo.ogImage}"`)
  }
  if (out.includes('<div id="app"></div>')) {
    out = out.replace('<div id="app"></div>', `<div id="app"></div>\n    ${fallback}`)
  }
  return out
}

if (!fs.existsSync(distDir)) {
  console.error('Run vite build first — dist/ not found')
  process.exit(1)
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
const indexPath = path.join(distDir, 'index.html')
let indexHtml = fs.readFileSync(indexPath, 'utf8')
indexHtml = injectIndex(indexHtml, config)
fs.writeFileSync(indexPath, indexHtml, 'utf8')
console.log('Injected static HTML + JSON-LD into dist/index.html')