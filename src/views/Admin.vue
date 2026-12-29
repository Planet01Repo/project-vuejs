<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { configSnapshot, saveAdminConfig, verifyAdminPassword } from '@/data/site'
import { readJsonResponse } from '@/utils/apiResponse'
import { Trash2, Upload } from 'lucide-vue-next'

const AUTH_KEY = 'montaro_admin_auth'
const tab = ref('seo')
const password = ref('')
const authed = ref(sessionStorage.getItem(AUTH_KEY) === '1')
const saving = ref(false)
const message = ref('')
const error = ref('')
const previewVersion = ref(0)
const uploadingBanner = ref(-1)
const orders = ref([])
const statuses = ref(['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'])
const loadingOrders = ref(false)

const draft = reactive(configSnapshot())
const menuJson = ref('')
const jsonError = ref('')

function onBlocksInput(e) {
  if (!draft.business) draft.business = { blocks: [] }
  draft.business.blocks = String(e.target.value)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

const bannerTargets = computed(() => {
  const ids = (draft.categories || []).map((c) => ({ value: c.id, label: c.name }))
  return [
    { value: 'popular', label: 'Popular / opening special' },
    { value: 'deals', label: 'Deals section' },
    ...ids
  ]
})

onMounted(() => {
  menuJson.value = JSON.stringify(
    { popularItems: draft.popularItems, categories: draft.categories, banners: draft.banners },
    null,
    2
  )
  if (authed.value) loadOrders()
})

async function login() {
  error.value = ''
  try {
    await verifyAdminPassword(password.value)
    sessionStorage.setItem(AUTH_KEY, '1')
    sessionStorage.setItem('montaro_admin_pwd', password.value)
    authed.value = true
    await loadOrders()
  } catch (e) {
    error.value = e.message
  }
}

function statusLabel(status) {
  return String(status || '')
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

async function loadOrders() {
  loadingOrders.value = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/orders', { headers: { 'X-Admin-Password': getPwd() } })
    const data = await readJsonResponse(res)
    if (!res.ok) throw new Error(data.message || 'Could not load orders')
    orders.value = data.orders || []
    statuses.value = data.statuses || statuses.value
  } catch (e) {
    error.value = e.message
  } finally {
    loadingOrders.value = false
  }
}

async function updateOrderStatus(order, status) {
  error.value = ''
  message.value = ''
  try {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': getPwd() },
      body: JSON.stringify({ status })
    })
    const data = await readJsonResponse(res)
    if (!res.ok) throw new Error(data.message || 'Could not update order')
    Object.assign(order, data.order)
    message.value = `Order ${order.id} status updated to ${statusLabel(status)}.`
  } catch (e) {
    error.value = e.message
  }
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem('montaro_admin_pwd')
  authed.value = false
  password.value = ''
}

function getPwd() {
  return sessionStorage.getItem('montaro_admin_pwd') || password.value
}

function previewSrc(path) {
  if (!path) return ''
  const normalized = path.startsWith('/') || path.startsWith('http') ? path : `/images/${path}`
  return previewVersion.value ? `${normalized}?v=${previewVersion.value}` : normalized
}

function bumpPreview() {
  previewVersion.value = Date.now()
}

function uploadImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Password': getPwd()
          },
          body: JSON.stringify({ filename: file.name, dataBase64: reader.result })
        })
        const data = await readJsonResponse(res)
        if (!res.ok) throw new Error(data.message || 'Upload failed')
        resolve(data.url)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

async function onBannerUpload(index, e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploadingBanner.value = index
  error.value = ''
  try {
    const url = await uploadImageFile(file)
    draft.banners[index].src = url
    bumpPreview()
    message.value = `Banner ${index + 1}: image uploaded and linked.`
  } catch (err) {
    error.value = err.message
  } finally {
    uploadingBanner.value = -1
    e.target.value = ''
  }
}

async function onUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    const url = await uploadImageFile(file)
    bumpPreview()
    message.value = `Uploaded ${url} — use in banners or paste into menu JSON.`
  } catch (err) {
    error.value = err.message
  }
  e.target.value = ''
}

function applyMenuJson() {
  jsonError.value = ''
  try {
    const parsed = JSON.parse(menuJson.value)
    if (parsed.popularItems) draft.popularItems = parsed.popularItems
    if (parsed.categories) draft.categories = parsed.categories
    if (parsed.banners) draft.banners = parsed.banners
    bumpPreview()
    message.value = 'Menu JSON applied to draft (click Save to publish).'
  } catch (e) {
    jsonError.value = 'Invalid JSON: ' + e.message
  }
}

function removeBanner(index) {
  draft.banners.splice(index, 1)
}

async function save() {
  saving.value = true
  message.value = ''
  error.value = ''
  try {
    if (tab.value === 'menu') applyMenuJson()
    if (jsonError.value) throw new Error(jsonError.value)
    await saveAdminConfig(
      {
        site: { ...draft.site },
        seo: { ...draft.seo },
        business: { ...draft.business },
        checkout: { ...draft.checkout },
        branches: draft.branches,
        banners: draft.banners,
        ingredientIcons: draft.ingredientIcons,
        popularItems: draft.popularItems,
        categories: draft.categories,
        faqs: draft.faqs
      },
      getPwd()
    )
    message.value = 'Saved. Menu, SEO, hours, and config are live on this server.'
  } catch (e) {
    error.value = e.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="admin-shell">
    <section class="admin">
      <template v-if="!authed">
        <h1>Montaro Admin</h1>
        <p class="hint">
          Sign in to edit menu, banners, SEO, hours, and orders. Use <code>npm run dev</code> locally, or
          <code>npm run build &amp;&amp; npm start</code> on your server, then open <strong>/admin</strong> on the same host.
        </p>
        <label class="field">
          Password
          <input v-model="password" type="password" autocomplete="current-password" @keyup.enter="login" />
        </label>
        <button class="btn" @click="login">Log in</button>
        <p v-if="error" class="err">{{ error }}</p>
        <RouterLink to="/" class="back">← Back to site</RouterLink>
      </template>

      <template v-else>
        <header class="top">
          <div>
            <h1>Montaro Admin</h1>
            <RouterLink to="/" class="back">← View website</RouterLink>
          </div>
          <div class="top-actions">
            <button class="btn" :disabled="saving" @click="save">{{ saving ? 'Saving…' : 'Save changes' }}</button>
            <button class="ghost" @click="logout">Log out</button>
          </div>
        </header>
        <p v-if="message" class="ok">{{ message }}</p>
        <p v-if="error" class="err">{{ error }}</p>

        <nav class="tabs">
          <button :class="{ on: tab === 'seo' }" @click="tab = 'seo'">SEO</button>
          <button :class="{ on: tab === 'contact' }" @click="tab = 'contact'">Contact &amp; hours</button>
          <button :class="{ on: tab === 'orders' }" @click="tab = 'orders'; loadOrders()">Orders</button>
          <button :class="{ on: tab === 'banners' }" @click="tab = 'banners'">Banners</button>
          <button :class="{ on: tab === 'menu' }" @click="tab = 'menu'">Menu (JSON)</button>
          <button :class="{ on: tab === 'upload' }" @click="tab = 'upload'">Images</button>
        </nav>

        <div v-show="tab === 'seo'" class="panel">
          <h2>Search &amp; social</h2>
          <label
            v-for="key in ['title', 'description', 'canonical', 'ogTitle', 'ogDescription', 'ogImage', 'twitterTitle', 'twitterDescription', 'themeColor', 'homeH1', 'homeSubtext']"
            :key="key"
            class="field"
          >
            {{ key }}
            <textarea v-if="key === 'description' || key === 'homeSubtext' || key === 'ogDescription'" v-model="draft.seo[key]" rows="3" />
            <input v-else v-model="draft.seo[key]" type="text" />
          </label>
          <div v-if="draft.seo.ogImage" class="seo-preview">
            <span class="preview-label">Social image preview</span>
            <img :src="previewSrc(draft.seo.ogImage)" alt="OG preview" @error="($event.target.style.opacity = '0.3')" />
          </div>
        </div>

        <div v-show="tab === 'contact'" class="panel">
          <h2>Brand &amp; delivery</h2>
          <label class="field">name <input v-model="draft.site.name" /></label>
          <label class="field">tagline <input v-model="draft.site.tagline" /></label>
          <label class="field">phone <input v-model="draft.site.phone" /></label>
          <label class="field">whatsapp (92…) <input v-model="draft.site.whatsapp" /></label>
          <label class="field">deliveryArea <input v-model="draft.site.deliveryArea" /></label>
          <label class="field">deliveryTime <input v-model="draft.site.deliveryTime" /></label>
          <label class="field">siteUrl <input v-model="draft.site.siteUrl" /></label>
          <label class="field">logo path <input v-model="draft.site.logo" /></label>
          <label class="field">background path <input v-model="draft.site.background" /></label>
          <h3 class="subhead">Opening hours (Asia/Karachi)</h3>
          <label class="field">opensAt (24h, e.g. 18:00) <input v-model="draft.business.opensAt" /></label>
          <label class="field">closesAt (24h, e.g. 23:00) <input v-model="draft.business.closesAt" /></label>
          <label class="field">hoursLabel <input v-model="draft.business.hoursLabel" /></label>
          <label class="field">hoursShort <input v-model="draft.business.hoursShort" /></label>
          <label class="field">deliveryFeeLabel <input v-model="draft.business.deliveryFeeLabel" /></label>
          <label class="field">blocks (one per line)
            <textarea :value="(draft.business?.blocks || []).join('\n')" rows="5" @input="onBlocksInput" />
          </label>
        </div>

        <div v-show="tab === 'orders'" class="panel">
          <div class="orders-head">
            <div>
              <h2>Orders</h2>
              <p class="hint">View customer orders and update delivery status. Customers can see the status on their order tracking page.</p>
            </div>
            <button class="ghost" @click="loadOrders">{{ loadingOrders ? 'Loading…' : 'Refresh' }}</button>
          </div>

          <p v-if="!orders.length" class="hint">No orders yet.</p>
          <article v-for="order in orders" :key="order.id" class="order-card">
            <div class="order-top">
              <div>
                <strong>#{{ order.id }}</strong>
                <span class="muted">{{ new Date(order.placedAt).toLocaleString('en-PK') }}</span>
              </div>
              <select :value="order.status" @change="updateOrderStatus(order, $event.target.value)">
                <option v-for="s in statuses" :key="s" :value="s">{{ statusLabel(s) }}</option>
              </select>
            </div>
            <div class="order-grid">
              <div><small>Name</small><span>{{ order.customer?.name }}</span></div>
              <div><small>Phone</small><span>{{ order.customer?.phone }}</span></div>
              <div><small>Total</small><span>Rs. {{ order.subtotal }}</span></div>
              <div><small>Payment</small><span>{{ order.payment }}</span></div>
            </div>
            <p class="addr"><strong>Address:</strong> {{ order.customer?.address }}</p>
            <a v-if="order.customer?.mapUrl" class="back" :href="order.customer.mapUrl" target="_blank" rel="noopener noreferrer">Open pin location</a>
            <ul class="order-lines">
              <li v-for="line in order.lines" :key="line.id + line.name">{{ line.qty }} × {{ line.name }} — Rs. {{ line.price * line.qty }}</li>
            </ul>
            <RouterLink class="track-admin" :to="{ name: 'order-status', params: { id: order.id } }">Customer tracking page</RouterLink>
          </article>
        </div>

        <div v-show="tab === 'banners'" class="panel banners-panel">
          <h2>Homepage slider</h2>
          <p class="hint">Upload a banner image or paste a path. Preview shows how it will look on the homepage carousel.</p>

          <article v-for="(b, i) in draft.banners" :key="i" class="banner-card">
            <div class="banner-head">
              <strong>Banner {{ i + 1 }}</strong>
              <button type="button" class="icon-btn danger" title="Remove banner" @click="removeBanner(i)">
                <Trash2 :size="16" />
              </button>
            </div>

            <div class="banner-layout">
              <div class="banner-preview">
                <img
                  v-if="b.src"
                  :src="previewSrc(b.src)"
                  :alt="`Banner ${i + 1} preview`"
                  @error="($event.target.classList.add('broken'))"
                />
                <p v-else class="no-preview">No image yet — upload or enter a path</p>
              </div>
              <div class="banner-fields">
                <label class="field">Image path
                  <input v-model="b.src" placeholder="/images/montaro-poster.jpg" @input="bumpPreview" />
                </label>
                <label class="field">Click scrolls to
                  <select v-model="b.target">
                    <option v-for="t in bannerTargets" :key="t.value" :value="t.value">{{ t.label }} ({{ t.value }})</option>
                  </select>
                </label>
                <label class="upload-btn">
                  <Upload :size="16" />
                  {{ uploadingBanner === i ? 'Uploading…' : 'Upload & replace image' }}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="onBannerUpload(i, $event)" />
                </label>
              </div>
            </div>
          </article>

          <button type="button" class="ghost" @click="draft.banners.push({ src: '/images/montaro-poster.jpg', target: 'popular' })">
            + Add banner slide
          </button>
        </div>

        <div v-show="tab === 'menu'" class="panel">
          <h2>Menu &amp; categories</h2>
          <p class="hint">Edit JSON, then click <strong>Apply JSON</strong> and <strong>Save changes</strong>.</p>
          <textarea v-model="menuJson" class="json" spellcheck="false" />
          <button class="ghost" @click="applyMenuJson">Apply JSON to draft</button>
          <p v-if="jsonError" class="err">{{ jsonError }}</p>
        </div>

        <div v-show="tab === 'upload'" class="panel">
          <h2>Upload image</h2>
          <p class="hint">Files are saved to <code>public/images/</code>.</p>
          <label class="upload-btn wide">
            <Upload :size="18" />
            Choose image file
            <input type="file" accept="image/*" hidden @change="onUpload" />
          </label>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  background: #f4f1ea;
}
.admin {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 16px 64px;
}
h1 { font-size: 1.6rem; color: #1b4332; margin-bottom: 4px; }
h2 { font-size: 1.1rem; margin-bottom: 12px; color: #1b4332; }
.subhead { font-size: 1rem; margin: 20px 0 10px; color: #1b4332; font-weight: 700; }
.hint { font-size: 13px; color: #6b7280; margin-bottom: 16px; line-height: 1.5; }
.field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; margin-bottom: 12px; }
input, textarea, select { font-weight: 400; padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 10px; background: #fff; }
.json { width: 100%; min-height: 360px; font-family: ui-monospace, monospace; font-size: 12px; margin-bottom: 10px; }
.btn { padding: 10px 18px; border-radius: 999px; background: #f08a24; color: #fff; font-weight: 700; cursor: pointer; border: none; }
.ghost { padding: 8px 14px; border-radius: 999px; border: 1px solid #1b4332; color: #1b4332; font-weight: 600; margin-top: 8px; background: #fff; cursor: pointer; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
.top-actions { display: flex; gap: 8px; align-items: center; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 16px 0; }
.tabs button { padding: 8px 14px; border-radius: 999px; border: 1px solid #e5e7eb; font-size: 13px; font-weight: 600; background: #fff; cursor: pointer; }
.tabs button.on { background: #1b4332; color: #fff; border-color: #1b4332; }
.panel { background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 20px; margin-bottom: 16px; }
.ok { color: #047857; font-size: 14px; margin-bottom: 8px; }
.err { color: #b91c1c; font-size: 14px; margin-top: 8px; }
.code, code { font-size: 12px; background: #f3f4f6; padding: 2px 6px; border-radius: 4px; }
.back { display: inline-block; margin-top: 8px; font-size: 14px; color: #1b4332; text-decoration: underline; }

.banner-card {
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 16px;
  background: #fdf6ec;
}
.banner-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; color: #1b4332; }
.icon-btn { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; }
.icon-btn.danger { color: #b91c1c; }
.banner-layout { display: grid; gap: 16px; }
@media (min-width: 720px) {
  .banner-layout { grid-template-columns: 1fr 1fr; align-items: start; }
}
.banner-preview {
  border-radius: 12px;
  overflow: hidden;
  background: #e5e7eb;
  aspect-ratio: 1920 / 633;
  display: flex;
  align-items: center;
  justify-content: center;
}
.banner-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.banner-preview img.broken { object-fit: contain; padding: 12px; opacity: 0.4; }
.no-preview { font-size: 13px; color: #6b7280; padding: 16px; text-align: center; }
.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #1b4332;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  width: fit-content;
}
.upload-btn.wide { margin-top: 12px; }
.seo-preview { margin-top: 12px; }
.seo-preview img { max-width: 100%; max-height: 200px; border-radius: 10px; border: 1px solid #e5e7eb; }
.preview-label { font-size: 12px; color: #6b7280; display: block; margin-bottom: 6px; }
.orders-head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; margin-bottom: 12px; }
.order-card { border: 1px solid #e5e7eb; border-radius: 14px; padding: 14px; margin-bottom: 12px; background: #fdf6ec; }
.order-top { display: flex; justify-content: space-between; gap: 12px; align-items: center; margin-bottom: 12px; }
.order-top strong { color: #1b4332; }
.muted { display: block; font-size: 12px; color: #6b7280; margin-top: 2px; }
.order-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }
.order-grid div { display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
.order-grid small { color: #6b7280; }
.addr { font-size: 13px; line-height: 1.5; margin: 8px 0; }
.order-lines { display: grid; gap: 4px; margin-top: 10px; font-size: 13px; color: #374151; }
.track-admin { display: inline-block; margin-top: 10px; color: #1b4332; font-weight: 700; text-decoration: underline; font-size: 13px; }
</style>