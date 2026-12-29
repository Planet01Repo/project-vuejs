export function uniqueMenuItems(config) {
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

/** Restaurant JSON-LD aligned with montaro-search-fix; prices/hours from config. */
export function buildRestaurantJsonLd(config) {
  const site = config.site || {}
  const seo = config.seo || {}
  const business = config.business || {}
  const baseUrl = (seo.canonical || site.siteUrl || '').replace(/\/?$/, '/')
  const items = uniqueMenuItems(config).map((item) => ({
    '@type': 'MenuItem',
    name: item.name,
    offers: {
      '@type': 'Offer',
      price: String(item.price),
      priceCurrency: 'PKR'
    }
  }))

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${baseUrl}#restaurant`,
    name: site.name || 'Montaro',
    description:
      business.kitchenDescription ||
      'Home-based pizza kitchen delivering chicken tikka pizza in Naya Nazimabad, Karachi.',
    url: seo.canonical || site.siteUrl,
    image: seo.ogImage,
    telephone: site.phoneTel || site.phone,
    priceRange: business.priceRange || 'Rs 500 - Rs 1400',
    currenciesAccepted: 'PKR',
    servesCuisine: 'Pizza',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Naya Nazimabad, Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK'
    },
    areaServed: {
      '@type': 'Place',
      name: site.deliveryArea || 'Naya Nazimabad, Karachi'
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: business.opensAt || '18:00',
      closes: business.closesAt || '23:00'
    },
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: {
        '@type': 'MenuSection',
        name: 'Pizza',
        hasMenuItem: items
      }
    }
  }
}

export function buildHomePrerenderHtml(config) {
  const site = config.site || {}
  const business = config.business || {}
  const seo = config.seo || {}
  const items = uniqueMenuItems(config)
  const menuLi = items
    .map((item) => {
      const note =
        item.oldPrice && item.oldPrice > item.price ? ` (regular Rs. ${item.oldPrice})` : ''
      return `<li>${item.name}: Rs. ${item.price}${note}</li>`
    })
    .join('\n      ')
  const intro =
    business.kitchenDescription ||
    'Montaro is a home-based pizza kitchen in Naya Nazimabad, Karachi.'
  return `<div class="montaro-prerender" data-prerender="home">
    <h1>${seo.homeH1 || 'Montaro Pizza in Naya Nazimabad, Karachi'}</h1>
    <p>${intro} ${business.deliveryFeeLabel || 'Free delivery'}.</p>
    <h2>Menu and prices</h2>
    <ul>
      ${menuLi}
    </ul>
    <h2>Hours and delivery</h2>
    <p>Open daily ${business.hoursShort || '6 PM to 11 PM'} (Asia/Karachi). Delivery in ${business.deliveryMinutesLabel || site.deliveryMinutesLabel || '45 to 50 minutes'}.</p>
    <h2>How to order</h2>
    <p>Order online, call <a href="tel:${site.phoneTel}">${site.phone}</a>, or <a href="https://wa.me/${site.whatsapp}">WhatsApp Montaro</a>.</p>
  </div>`
}

export function buildCheckoutPrerenderHtml() {
  return `<div class="montaro-prerender" data-prerender="checkout">
    <h1>Checkout</h1>
    <p>Enter your Naya Nazimabad delivery details to place your Montaro pizza order.</p>
  </div>`
}

export function buildPolicyPrerenderHtml(title, heading) {
  return `<div class="montaro-prerender" data-prerender="page">
    <h1>${heading}</h1>
    <p>${title}</p>
  </div>`
}

export const POLICY_PAGES = [
  { dir: 'pages/faqs', slug: 'faqs', title: 'FAQs | Montaro Pizza Naya Nazimabad', heading: 'FAQs' },
  {
    dir: 'pages/privacy-policy',
    slug: 'privacy-policy',
    title: 'Privacy Policy | Montaro Pizza',
    heading: 'Privacy Policy'
  },
  {
    dir: 'pages/shipping-policy',
    slug: 'shipping-policy',
    title: 'Delivery Policy | Montaro Pizza Naya Nazimabad',
    heading: 'Delivery Policy'
  },
  {
    dir: 'pages/terms-and-conditions',
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions | Montaro',
    heading: 'Terms & Conditions'
  }
]

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
}

export function applyHead(html, { title, description, robots, canonical, ogTitle, jsonLd }) {
  let out = html
  if (title) out = out.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`)
  if (description) {
  const descTag = `<meta name="description" content="${escapeAttr(description)}" />`
    out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, descTag)
    out = out.replace(
      /<meta\s*\n\s*name="description"\s*\n\s*content="[^"]*"\s*\n\s*\/>/,
      descTag
    )
  }
  if (robots) {
    out = out.replace(/<meta name="robots" content="[^"]*"/, `<meta name="robots" content="${robots}"`)
  }
  if (canonical) {
    out = out.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${canonical}"`)
    out = out.replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${canonical}"`)
  }
  if (ogTitle) {
    out = out.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${ogTitle}"`)
    out = out.replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${ogTitle}"`)
  }
  if (jsonLd === null) {
    out = out.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
  } else if (jsonLd) {
    const block = `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`
    out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, block)
  }
  return out
}

export function injectAppPrerender(html, prerenderInner) {
  let out = html.replace(/<main id="montaro-static-fallback">[\s\S]*?<\/main>/g, '')
  out = out.replace(/\s*<main id="montaro-static-fallback">[\s\S]*?<\/main>/g, '')
  if (out.includes('<div id="app"></div>')) {
    return out.replace(`<div id="app"></div>`, `<div id="app">${prerenderInner}</div>`)
  }
  if (/<div id="app">/.test(out)) {
    return out.replace(/<div id="app">[\s\S]*?<\/div>(?=\s*<script)/, `<div id="app">${prerenderInner}</div>`)
  }
  return out
}