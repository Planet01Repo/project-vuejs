import { reactive } from 'vue'
import { applySeo } from '@/utils/seo'
import { uniqueMenuItems } from '@/utils/business'
import { readJsonResponse } from '@/utils/apiResponse'
import defaultConfig from '../../public/montaro-config.json'

function replaceArray(target, next) {
  if (!Array.isArray(next)) return
  target.splice(0, target.length, ...next)
}

async function loadDefaultConfig() {
  const res = await fetch('/montaro-config.json')
  if (!res.ok) throw new Error('Missing montaro-config.json')
  return res.json()
}

export const siteConfig = reactive({
  loaded: false,
  site: {},
  seo: {},
  business: {},
  checkout: {},
  branches: [],
  banners: [],
  ingredientIcons: {},
  popularItems: [],
  categories: [],
  faqs: [],
  footerLinks: [
    { slug: 'privacy-policy', title: 'Privacy Policy' },
    { slug: 'faqs', title: 'FAQs' },
    { slug: 'shipping-policy', title: 'Delivery Policy' },
    { slug: 'terms-and-conditions', title: 'Terms & Conditions' }
  ]
})

applyConfig(defaultConfig)

function applyConfig(data) {
  if (!data) return
  if (data.site) Object.assign(siteConfig.site, data.site)
  if (data.seo) Object.assign(siteConfig.seo, data.seo)
  if (data.business) Object.assign(siteConfig.business, data.business)
  if (data.checkout) Object.assign(siteConfig.checkout, data.checkout)
  if (data.branches) replaceArray(siteConfig.branches, data.branches)
  if (data.banners) replaceArray(siteConfig.banners, data.banners)
  if (data.ingredientIcons) Object.assign(siteConfig.ingredientIcons, data.ingredientIcons)
  if (data.popularItems) replaceArray(siteConfig.popularItems, data.popularItems)
  if (data.categories) replaceArray(siteConfig.categories, data.categories)
  if (data.faqs) replaceArray(siteConfig.faqs, data.faqs)
}

function refreshSeo() {
  const menuSample = uniqueMenuItems()[0]
  applySeo(siteConfig.seo, {
    ...siteConfig.site,
    business: siteConfig.business,
    _menuSample: menuSample
  })
}

export async function loadSiteConfig() {
  try {
    const data = await loadDefaultConfig()
    applyConfig(data)
  } catch (e) {
    console.error('[Montaro] Could not load montaro-config.json', e)
  }
  siteConfig.loaded = true
  refreshSeo()
  const { refreshUiBranch } = await import('@/store/ui.js')
  refreshUiBranch()
}

export async function fetchAdminConfig() {
  const res = await fetch('/api/admin/config')
  const data = await readJsonResponse(res)
  if (!res.ok) throw new Error(data.message || 'Admin API unavailable')
  return data
}

export async function saveAdminConfig(payload, password) {
  const res = await fetch('/api/admin/config', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Password': password
    },
    body: JSON.stringify(payload)
  })
  const data = await readJsonResponse(res)
  if (!res.ok) throw new Error(data.message || 'Save failed')
  applyConfig(payload)
  refreshSeo()
  return data
}

export async function verifyAdminPassword(password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  })
  const data = await readJsonResponse(res)
  if (!res.ok) throw new Error(data.message || 'Login failed')
  return true
}

export function allItems() {
  const seen = new Set()
  const list = []
  for (const item of [...siteConfig.popularItems, ...siteConfig.categories.flatMap((c) => c.items || [])]) {
    if (!item || seen.has(item.id)) continue
    seen.add(item.id)
    list.push(item)
  }
  return list
}

export function configSnapshot() {
  return {
    site: { ...siteConfig.site },
    seo: { ...siteConfig.seo },
    business: JSON.parse(JSON.stringify(siteConfig.business || {})),
    checkout: JSON.parse(JSON.stringify(siteConfig.checkout || {})),
    branches: JSON.parse(JSON.stringify(siteConfig.branches)),
    banners: JSON.parse(JSON.stringify(siteConfig.banners)),
    ingredientIcons: { ...siteConfig.ingredientIcons },
    popularItems: JSON.parse(JSON.stringify(siteConfig.popularItems)),
    categories: JSON.parse(JSON.stringify(siteConfig.categories)),
    faqs: JSON.parse(JSON.stringify(siteConfig.faqs))
  }
}