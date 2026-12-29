import { siteConfig } from '@/store/siteConfig'
import { uniqueMenuItems } from '@/utils/business'

export function buildRestaurantJsonLd(config = siteConfig) {
  const site = config.site || {}
  const seo = config.seo || {}
  const business = config.business || {}
  const items = uniqueMenuItems().map((item) => ({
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
    '@id': `${seo.canonical || site.siteUrl}#restaurant`,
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

export function buildHomeFallbackHtml(config = siteConfig) {
  const site = config.site || {}
  const business = config.business || {}
  const seo = config.seo || {}
  const items = uniqueMenuItems()
  const menuLi = items
    .map((item) => {
      const regular =
        item.oldPrice && item.oldPrice > item.price
          ? ` (regular price Rs. ${item.oldPrice})`
          : ''
      return `<li>${item.name}: Rs. ${item.price}${item.name.includes('Medium Chicken Tikka') && item.oldPrice ? ' opening price' + regular : ''}</li>`
    })
    .join('\n    ')

  return `<main id="montaro-static-fallback">
  <h1>${seo.homeH1 || 'Montaro Pizza in Naya Nazimabad, Karachi'}</h1>
  <p>${business.kitchenDescription || 'Montaro is a home-based pizza kitchen in Naya Nazimabad, Karachi.'} We deliver ${business.deliveryFeeLabel || 'free delivery'} inside Naya Nazimabad only.</p>
  <h2>Menu and prices</h2>
  <ul>
    ${menuLi}
  </ul>
  <h2>Hours and delivery</h2>
  <p>${openingFallbackText(business)}</p>
  <h2>How to order</h2>
  <p>Order on this website, call <a href="tel:${site.phoneTel}">${site.phone}</a>, or <a href="https://wa.me/${site.whatsapp}">message Montaro on WhatsApp</a>.</p>
  <h2>Who delivers pizza in Naya Nazimabad?</h2>
  <p>Montaro delivers pizza to homes across Naya Nazimabad, Karachi, every evening from 6 PM to 11 PM.</p>
</main>`
}

function openingFallbackText(business) {
  return `Open daily from ${business.hoursShort || '6 PM to 11 PM'}. Delivery takes about ${business.deliveryMinutesLabel || '45 to 50 minutes'}. Cash on delivery and bank transfer on WhatsApp are available.`
}