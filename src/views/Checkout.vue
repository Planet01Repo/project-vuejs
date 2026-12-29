<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { cart } from '@/store/cart'
import { ui } from '@/store/ui'
import { site, siteConfig } from '@/data/site'
import { img, onImgError, formatPrice } from '@/utils/assets'
import { saveLocalOrder } from '@/utils/localOrders'
import {
  isValidPkMobile,
  formatPkPhoneDisplay,
  deliverySlotOptions,
  resolveDeliverySlotLabel,
  openingHoursText
} from '@/utils/business'

const router = useRouter()
const form = reactive({
  name: '',
  phone: '',
  block: '',
  blockOther: '',
  houseStreet: '',
  mapUrl: '',
  latitude: '',
  longitude: '',
  deliverySlot: '',
  payment: 'cod',
  orderSource: '',
  comments: ''
})

const showMapFields = ref(false)
const errors = ref({})
const submitting = ref(false)
const locating = ref(false)
const locationMsg = ref('')
const errorSummary = ref('')

const blocks = computed(() => siteConfig.business?.blocks || ['Other'])
const paymentMethods = computed(() => siteConfig.checkout?.paymentMethods || [{ id: 'cod', label: 'Cash on Delivery' }])
const orderSources = computed(() => siteConfig.checkout?.orderSources || [])
const slotOptions = computed(() => deliverySlotOptions())

watch(
  slotOptions,
  (opts) => {
    if (!opts.length) {
      form.deliverySlot = ''
      return
    }
    if (!opts.some((o) => o.value === form.deliverySlot)) {
      form.deliverySlot = opts[0].value
    }
  },
  { immediate: true }
)

function buildAddressLine() {
  const blockLabel =
    form.block === 'Other' ? form.blockOther.trim() : form.block.trim()
  const parts = [form.houseStreet.trim(), blockLabel, site.deliveryArea].filter(Boolean)
  return parts.join(', ')
}

function nextOrderId() {
  const n = Date.now().toString(36).toUpperCase()
  return `MT-${n.slice(-6)}`
}

const fieldOrder = ['name', 'phone', 'block', 'blockOther', 'houseStreet', 'deliverySlot', 'payment']

function focusFirstError(e) {
  for (const key of fieldOrder) {
    if (!e[key]) continue
    const el = document.getElementById(`field-${key}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.focus({ preventScroll: true })
      break
    }
  }
}

function validate() {
  const e = {}
  if (!form.name.trim()) e.name = 'Please enter your name.'
  if (!form.phone.trim()) e.phone = 'Please enter your phone number.'
  else if (!isValidPkMobile(form.phone)) e.phone = 'Use a Pakistani mobile like 03XX XXXXXXX or +92 3XX XXXXXXX.'
  if (!form.block) e.block = 'Select your block in Naya Nazimabad.'
  if (form.block === 'Other' && !form.blockOther.trim()) e.blockOther = 'Tell us your block or area.'
  if (!form.houseStreet.trim()) e.houseStreet = 'Enter house number and street.'
  const slotOk = slotOptions.value.some((o) => o.value === form.deliverySlot)
  if (!form.deliverySlot || !slotOk) e.deliverySlot = 'Select a delivery time.'
  if (!form.payment) e.payment = 'Choose how you will pay.'
  errors.value = e
  const keys = Object.keys(e)
  if (keys.length) {
    errorSummary.value = `Please fix ${keys.length} field${keys.length === 1 ? '' : 's'} above.`
    focusFirstError(e)
  } else errorSummary.value = ''
  return !keys.length
}

function getPinLocation() {
  locationMsg.value = ''
  if (!navigator.geolocation) {
    locationMsg.value = 'Location not supported. Paste a Google Maps link instead.'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude).toFixed(7)
      const lng = Number(pos.coords.longitude).toFixed(7)
      form.latitude = lat
      form.longitude = lng
      form.mapUrl = `https://www.google.com/maps?q=${lat},${lng}`
      showMapFields.value = true
      locationMsg.value = 'Pin location attached.'
      locating.value = false
    },
    (err) => {
      const reason = err.code === 1 ? 'Permission denied.' : 'Could not get location.'
      locationMsg.value = `${reason} You can paste a Google Maps link manually.`
      locating.value = false
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
  )
}

async function tryServerOrder(order) {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Server unavailable')
  return data.order || order
}

async function place() {
  if (!validate() || submitting.value) return
  submitting.value = true
  errors.value = {}

  const paymentLabel = paymentMethods.value.find((p) => p.id === form.payment)?.label || 'Cash on Delivery'
  const slotLabel = resolveDeliverySlotLabel(form.deliverySlot)

  const customer = {
    name: form.name.trim(),
    phone: formatPkPhoneDisplay(form.phone),
    block: form.block === 'Other' ? form.blockOther.trim() : form.block,
    houseStreet: form.houseStreet.trim(),
    address: buildAddressLine(),
    mapUrl: form.mapUrl.trim(),
    latitude: form.latitude,
    longitude: form.longitude,
    deliverySlot: slotLabel,
    orderSource: form.orderSource,
    comments: form.comments.trim()
  }

  let order = {
    id: nextOrderId(),
    placedAt: new Date().toISOString(),
    customer,
    type: ui.orderType,
    branchId: ui.branch.id,
    branchName: ui.branch.name,
    payment: paymentLabel,
    deliverySlot: slotLabel,
    orderSource: form.orderSource || undefined,
    lines: cart.state.lines.map((l) => ({ ...l })),
    subtotal: cart.subtotal.value,
    status: 'pending',
    statusLabel: 'Order received',
    history: [{ status: 'pending', at: new Date().toISOString(), note: 'Order received' }]
  }

  try {
    try {
      order = await tryServerOrder(order)
    } catch {
      /* static hosting: order is still saved on this device */
    }
    order = saveLocalOrder(order)
    cart.clear()
    router.push({ name: 'receipt', query: { order: order.id } })
  } catch (e) {
    errors.value = { submit: e.message || 'Could not place order. Please try again.' }
    errorSummary.value = errors.value.submit
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="checkout">
    <p class="back-top">
      <RouterLink to="/">← Back to menu</RouterLink>
    </p>
    <h1>Checkout</h1>
    <p class="lead">
      Delivering to <strong>Naya Nazimabad, Karachi</strong> only · {{ site.deliveryTime }} · {{ openingHoursText() }}
    </p>

    <div v-if="!cart.state.lines.length" class="card empty">
      <p>Your cart is empty.</p>
      <RouterLink to="/" class="btn">Browse the menu</RouterLink>
    </div>

    <div v-else class="layout">
      <form class="card" novalidate @submit.prevent="place">
        <div class="head">
          <h2>Delivery details</h2>
        </div>
        <p class="where">We deliver inside <strong>{{ site.deliveryArea }}</strong> · {{ siteConfig.business?.deliveryFeeLabel || 'Free delivery' }}</p>

        <label>
          Full name *
          <input
            id="field-name"
            v-model="form.name"
            type="text"
            autocomplete="name"
            placeholder="Your name"
            :aria-invalid="!!errors.name"
            :aria-describedby="errors.name ? 'err-name' : undefined"
          />
          <small v-if="errors.name" id="err-name" role="alert">{{ errors.name }}</small>
        </label>

        <label>
          Mobile number *
          <input
            id="field-phone"
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            placeholder="03XX XXXXXXX"
            :aria-invalid="!!errors.phone"
            :aria-describedby="errors.phone ? 'err-phone' : undefined"
          />
          <small v-if="errors.phone" id="err-phone" role="alert">{{ errors.phone }}</small>
        </label>

        <label>
          Block *
          <select
            id="field-block"
            v-model="form.block"
            :aria-invalid="!!errors.block"
            :aria-describedby="errors.block ? 'err-block' : undefined"
          >
            <option value="" disabled>Select block</option>
            <option v-for="b in blocks" :key="b" :value="b">{{ b }}</option>
          </select>
          <small v-if="errors.block" id="err-block" role="alert">{{ errors.block }}</small>
        </label>

        <label v-if="form.block === 'Other'">
          Your block / area *
          <input
            id="field-blockOther"
            v-model="form.blockOther"
            type="text"
            placeholder="e.g. Street 5, Sector name"
            :aria-invalid="!!errors.blockOther"
          />
          <small v-if="errors.blockOther" role="alert">{{ errors.blockOther }}</small>
        </label>

        <label>
          House & street *
          <input
            id="field-houseStreet"
            v-model="form.houseStreet"
            type="text"
            autocomplete="street-address"
            placeholder="House #, street, nearby landmark"
            :aria-invalid="!!errors.houseStreet"
          />
          <small v-if="errors.houseStreet" role="alert">{{ errors.houseStreet }}</small>
        </label>

        <button type="button" class="toggle-map" @click="showMapFields = !showMapFields">
          {{ showMapFields ? 'Hide map link' : 'Add Google Maps pin (optional)' }}
        </button>

        <template v-if="showMapFields">
          <div class="pin-box">
            <div>
              <strong>Delivery pin</strong>
              <p>Attach your pin for faster delivery.</p>
            </div>
            <button type="button" class="pin-btn" :disabled="locating" @click="getPinLocation">
              {{ locating ? 'Getting pin…' : 'Use my location' }}
            </button>
          </div>
          <label>
            Google Maps link
            <input v-model="form.mapUrl" type="url" placeholder="https://maps.google.com/..." />
          </label>
          <p v-if="locationMsg" class="location-msg">{{ locationMsg }}</p>
        </template>

        <label>
          Delivery time *
          <select
            id="field-deliverySlot"
            v-model="form.deliverySlot"
            :aria-invalid="!!errors.deliverySlot"
            :aria-describedby="errors.deliverySlot ? 'err-deliverySlot' : undefined"
          >
            <option v-if="!slotOptions.length" disabled value="">No slots available</option>
            <option v-else-if="!form.deliverySlot" disabled value="">Select delivery time</option>
            <option v-for="opt in slotOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
          <small v-if="errors.deliverySlot" id="err-deliverySlot" role="alert">{{ errors.deliverySlot }}</small>
        </label>

        <fieldset class="pay-field">
          <legend>Payment *</legend>
          <label v-for="p in paymentMethods" :key="p.id" class="radio">
            <input v-model="form.payment" type="radio" name="payment" :value="p.id" />
            <span>{{ p.label }}</span>
          </label>
          <small v-if="errors.payment" role="alert">{{ errors.payment }}</small>
        </fieldset>

        <label v-if="orderSources.length">
          How did you hear about us? (optional)
          <select v-model="form.orderSource">
            <option value="">—</option>
            <option v-for="s in orderSources" :key="s" :value="s">{{ s }}</option>
          </select>
        </label>

        <label>
          Order notes (optional)
          <textarea v-model="form.comments" rows="2" placeholder="Gate code, floor, etc." />
        </label>

        <div class="mobile-summary card nested">
          <h2>Order summary</h2>
          <ul>
            <li v-for="l in cart.state.lines" :key="l.id + l.note">
              <img :src="img(l.image)" :alt="l.name" width="52" height="52" loading="lazy" @error="onImgError" />
              <div class="m">
                <strong>{{ l.name }}</strong>
                <small>Qty {{ l.qty }}</small>
              </div>
              <span>{{ formatPrice(l.price * l.qty) }}</span>
            </li>
          </ul>
          <div class="total"><span>Subtotal</span><strong>{{ formatPrice(cart.subtotal.value) }}</strong></div>
        </div>

        <p class="cod-note">
          Your order is placed on this website when you tap Place Order. You can optionally message us on WhatsApp from the next screen — sending is not required.
        </p>

        <p v-if="errorSummary" class="error-summary" role="alert" aria-live="assertive">{{ errorSummary }}</p>

        <button class="place" type="submit" :disabled="submitting" :aria-busy="submitting">
          {{ submitting ? 'Placing order…' : `Place Order · ${formatPrice(cart.subtotal.value)}` }}
        </button>
      </form>

      <aside class="card summary desktop-only">
        <h2>Order summary</h2>
        <ul>
          <li v-for="l in cart.state.lines" :key="l.id + l.note">
            <img :src="img(l.image)" :alt="l.name" width="52" height="52" loading="lazy" @error="onImgError" />
            <div class="m">
              <strong>{{ l.name }}</strong>
              <small>Qty {{ l.qty }}</small>
            </div>
            <span>{{ formatPrice(l.price * l.qty) }}</span>
          </li>
        </ul>
        <div class="total"><span>Subtotal</span><strong>{{ formatPrice(cart.subtotal.value) }}</strong></div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.checkout {
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  padding: 16px 12px calc(56px + env(safe-area-inset-bottom, 0px));
  overflow-x: hidden;
  box-sizing: border-box;
}
.back-top { margin-bottom: 8px; }
.back-top a { color: #1b4332; font-weight: 700; font-size: 14px; text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; }
h1 { font-size: 1.75rem; font-weight: 700; color: #1b4332; margin-bottom: 8px; }
.lead { font-size: 14px; color: #4b5563; margin-bottom: 18px; line-height: 1.5; }
.layout { display: grid; gap: 20px; min-width: 0; width: 100%; }
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.nested { background: #fdf6ec; border-color: rgba(27, 67, 50, 0.12); }
.head { display: flex; justify-content: space-between; align-items: center; }
h2 { font-size: 1.1rem; font-weight: 700; }
.where { font-size: 14px; color: #4b5563; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 600; color: #374151; }
input, textarea, select {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  background: #fff;
  font-weight: 400;
  resize: none;
  font-size: 16px;
  min-height: 44px;
}
input:focus, textarea:focus, select:focus { outline: 2px solid #1b4332; outline-offset: 2px; border-color: #1b4332; }
small { color: #b91c1c; font-weight: 500; }
.pay-field { border: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.pay-field legend { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.radio { flex-direction: row; align-items: center; gap: 10px; font-weight: 500; }
.radio input { width: 18px; height: 18px; min-height: auto; }
.cod-note { font-size: 13px; color: #4b5563; line-height: 1.5; padding: 12px; background: #f0fdf4; border-radius: 12px; border: 1px solid #bbf7d0; }
.error-summary { padding: 10px 12px; border-radius: 10px; background: #fef2f2; color: #b91c1c; font-weight: 600; font-size: 14px; }
.pin-box { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; background: #fdf6ec; border: 1px solid rgba(27,67,50,.14); border-radius: 14px; }
.pin-box strong { color: #1b4332; font-size: 14px; }
.pin-box p { color: #6b7280; font-size: 12px; line-height: 1.5; margin-top: 2px; }
.pin-btn, .toggle-map { padding: 10px 14px; border-radius: 999px; background: #1b4332; color: #fff; font-weight: 700; font-size: 13px; }
.toggle-map { align-self: flex-start; background: transparent; color: #1b4332; border: 1px solid #1b4332; }
.pin-btn:disabled { opacity: .65; cursor: wait; }
.location-msg { font-size: 13px; color: #1b4332; }
.submit-error { display: block; }
.place {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding: 14px 16px;
  border-radius: 999px;
  background: #f08a24;
  color: #fff;
  font-weight: 700;
  margin-top: 4px;
  cursor: pointer;
  min-height: 48px;
  font-size: 15px;
  line-height: 1.25;
}
.place:disabled { opacity: .6; cursor: default; }
.summary ul, .mobile-summary ul { display: flex; flex-direction: column; gap: 12px; list-style: none; padding: 0; margin: 0; }
.summary li, .mobile-summary li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  min-width: 0;
}
.m strong {
  word-break: break-word;
  overflow-wrap: anywhere;
}
.mobile-summary li > span:last-child {
  flex-shrink: 0;
  white-space: nowrap;
}
.summary img, .mobile-summary img { width: 52px; height: 52px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.m { flex: 1; display: flex; flex-direction: column; }
.m small { color: #6b7280; font-weight: 400; }
.total { display: flex; justify-content: space-between; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 16px; }
.empty { align-items: center; text-align: center; padding: 40px 20px; }
.btn { display: inline-block; padding: 12px 24px; border-radius: 999px; background: #1b4332; color: #fff; font-weight: 600; text-decoration: none; min-height: 44px; }
.desktop-only { display: none; }
@media (min-width: 900px) {
  .layout { grid-template-columns: 1.4fr 1fr; align-items: start; }
  .desktop-only { display: flex; }
  .nested { display: none; }
}
</style>