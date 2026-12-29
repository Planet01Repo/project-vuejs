import { buildRestaurantJsonLd } from '@/utils/structuredData'
import { siteConfig } from '@/store/siteConfig'

function setMeta(name, content, attr = 'name') {
  if (content == null || content === '') return
  let el = document.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setLink(rel, href) {
  if (!href) return
  let el = document.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applySeo(seo = {}, site = {}) {
  if (!seo || typeof document === 'undefined') return

  if (seo.title) document.title = seo.title
  setMeta('description', seo.description)
  setMeta('theme-color', seo.themeColor)
  setLink('canonical', seo.canonical)

  setMeta('og:title', seo.ogTitle, 'property')
  setMeta('og:description', seo.ogDescription, 'property')
  setMeta('og:image', seo.ogImage, 'property')
  setMeta('og:url', seo.canonical || site.siteUrl, 'property')
  setMeta('og:type', 'website', 'property')

  setMeta('twitter:card', 'summary_large_image')
  setMeta('twitter:title', seo.twitterTitle || seo.ogTitle)
  setMeta('twitter:description', seo.twitterDescription || seo.ogDescription)
  setMeta('twitter:image', seo.ogImage)

  const scriptId = 'montaro-json-ld'
  let script = document.getElementById(scriptId)
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = scriptId
    document.head.appendChild(script)
  }

  script.textContent = JSON.stringify(buildRestaurantJsonLd(siteConfig), null, 2)
}