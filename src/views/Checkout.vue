<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { cart } from '@/store/cart'
import { ui } from '@/store/ui'
import { allItems } from '@/data/site'
import { img, onImgError, formatPrice } from '@/utils/assets'
import { Settings2, ChevronDown, ChevronUp, AlertCircle } from 'lucide-vue-next'
import { ORDER_API_URL } from '@/constants/api'

const router = useRouter()
const form = reactive({
  name: ui.user?.name || '',
  phone: ui.user?.phone || '',
  phoneExtension: '',
  email: '',
  address: '',
  comments: '',
  notes: '',
  branchId: '1',
  customerCode: 45058,
  billNumber: '',
  orderType: '0',
  prefix: 'Demo-',
  apiUrl: ORDER_API_URL,
  mockMode: false
})

const errors = ref({})
const submitting = ref(false)
const apiError = ref('')
const showApiConfig = ref(false)
const sequenceInfo = ref({ branchId: '1', prefix: 'Demo-', nextOrderNumber: 1, formattedOrderNumber: 'Demo-001' })

const nextOrderLabel = computed(() => {
  if (sequenceInfo.value.formattedOrderNumber) return sequenceInfo.value.formattedOrderNumber
  const num = sequenceInfo.value.nextOrderNumber || 1
  const pfx = sequenceInfo.value.prefix || 'Demo-'
  return `${pfx}${String(num).padStart(3, '0')}`
})

async function fetchSequence() {
  try {
    const res = await fetch('/api/local/order/sequence')
    if (res.ok) {
      const data = await res.json()
      sequenceInfo.value = data
      if (data.branchId) form.branchId = data.branchId
      if (data.prefix) form.prefix = data.prefix
      if (data.apiUrl) form.apiUrl = data.apiUrl
    }
  } catch {}
}

onMounted(() => {
  fetchSequence()
})

function productCodeFor(line) {
  if (line.productCode) return line.productCode
  if (line.ProductCode) return line.ProductCode
  if (line.code) return line.code
  const [itemId, variantName] = String(line.id).split('|')
  const item = allItems().find((entry) => entry.id === itemId)
  const variant = item?.variants?.find((entry) => entry.name === variantName)
  return variant?.productCode || variant?.ProductCode || item?.productCode || item?.ProductCode || item?.code || itemId || 'PROD1'
}

function validate() {
  const e = {}
  if (!form.name.trim()) e.name = 'Please enter your name.'
  if (!form.phone.trim()) e.phone = 'Please enter your phone number.'
  if (!form.address.trim()) e.address = 'Please enter your address.'
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address.'
  errors.value = e
  return !Object.keys(e).length
}

async function place() {
  if (!validate() || submitting.value) return
  submitting.value = true
  apiError.value = ''

  try {
    const payloadBody = {
      mockMode: Boolean(form.mockMode),
      apiUrl: form.apiUrl?.trim(),
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        phoneExtension: form.phoneExtension.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        comments: form.comments.trim(),
        notes: form.notes.trim(),
        branchId: form.branchId.trim() || '1',
        customerCode: Number(form.customerCode) || 45058,
        billNumber: form.billNumber.trim(),
        prefix: form.prefix || 'Demo-',
        orderType: String(form.orderType)
      },
      lines: cart.state.lines.map((line) => ({
        id: line.id,
        productCode: productCodeFor(line),
        name: line.name,
        description: line.description,
        note: line.note,
        price: line.price,
        qty: line.qty,
        taxAmt: line.taxAmt || 0
      }))
    }

    const response = await fetch('/api/local/order/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payloadBody)
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      const errMsg = data.message || `Failed to create order (HTTP ${response.status}).`
      const urlInfo = data.targetUrl ? `[Target: ${data.targetUrl}] ` : ''
      throw new Error(`${urlInfo}${errMsg}`)
    }

    const order = {
      id: data.orderNumber,
      placedAt: new Date().toISOString(),
      customer: { ...form },
      type: ui.orderType,
      branchId: data.branchId || form.branchId,
      branchName: ui.branch.name,
      targetUrl: data.targetUrl || form.apiUrl,
      payment: form.orderType === '1' ? 'Paid Card (Order Type: 1)' : 'Delivery COD (Order Type: 0)',
      lines: cart.state.lines.map((l) => ({ ...l, productCode: productCodeFor(l) })),
      subtotal: data.total ?? cart.subtotal.value,
      mocked: Boolean(data.mocked),
      payloadSent: data.payloadSent,
      upstream: data.upstream
    }

    try { localStorage.setItem('pgp_last_order', JSON.stringify(order)) } catch {}
    cart.clear()
    router.push('/receipt')
  } catch (error) {
    apiError.value = error.message || 'Could not create the order.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="checkout">
    <div class="title-row">
      <h1>Checkout</h1>
      <div class="next-order-badge" title="Next order number in sequence">
        <span>Next Order #: <strong>{{ nextOrderLabel }}</strong></span>
      </div>
    </div>

    <div v-if="!cart.state.lines.length" class="card empty">
      <p>Your cart is empty.</p>
      <RouterLink to="/" class="btn">Browse the menu</RouterLink>
    </div>

    <div v-else class="layout">
      <form class="card" novalidate @submit.prevent="place">
        <div class="head">
          <h2>Customer Details</h2>
          <button type="button" class="chg" @click="ui.locationOpen = true">Change Location</button>
        </div>
        <p class="where">{{ ui.orderType === 'delivery' ? 'Delivering from' : 'Pickup at' }} <strong>{{ ui.branch.name }}</strong></p>

        <!-- Customer inputs needed for API -->
        <label>
          Full Name *
          <input v-model="form.name" type="text" autocomplete="name" placeholder="Enter customer name" />
          <small v-if="errors.name">{{ errors.name }}</small>
        </label>

        <div class="grid-2">
          <label>
            Phone Number *
            <input v-model="form.phone" type="tel" autocomplete="tel" placeholder="e.g. 03001234567" />
            <small v-if="errors.phone">{{ errors.phone }}</small>
          </label>
          <label>
            Phone Extension (optional)
            <input v-model="form.phoneExtension" type="text" placeholder="e.g. 101" />
          </label>
        </div>

        <label>
          Address *
          <textarea v-model="form.address" rows="2" placeholder="Enter delivery or customer address"></textarea>
          <small v-if="errors.address">{{ errors.address }}</small>
        </label>

        <label>
          Comments / Special Instructions (optional)
          <textarea v-model="form.comments" rows="2" placeholder="Any comments for the order..."></textarea>
        </label>

        <!-- API Configuration Collapsible -->
        <div class="demo-config-box">
          <button type="button" class="config-toggle" @click="showApiConfig = !showApiConfig">
            <span class="cfg-title"><Settings2 :size="16" /> Branch & API Settings</span>
            <span class="cfg-arrow">
              <ChevronUp v-if="showApiConfig" :size="16" />
              <ChevronDown v-else :size="16" />
            </span>
          </button>

          <div v-if="showApiConfig" class="config-body">
            <label style="margin-bottom: 12px;">
              Target Backend API URL
              <input v-model="form.apiUrl" type="text" :placeholder="ORDER_API_URL" />
              <span style="font-size: 11px; color: #6b7280; font-weight: normal; margin-top: 2px;">
                Browser communicates through the local sequence manager which forwards directly to this URL.
              </span>
            </label>

            <div class="grid-4">
              <label>
                Order Prefix
                <input v-model="form.prefix" type="text" placeholder="Demo-" />
              </label>
              <label>
                Location Code (BranchId)
                <input v-model="form.branchId" type="text" placeholder="1" />
              </label>
              <label>
                Customer Code
                <input v-model.number="form.customerCode" type="number" placeholder="45058" />
              </label>
              <label>
                Bill Number (optional)
                <input v-model="form.billNumber" type="text" placeholder="Auto-generated if empty" />
              </label>
            </div>

            <div class="mock-option">
              <label class="mock-label">
                <input v-model="form.mockMode" type="checkbox" />
                <span><strong>Offline Demo Mode</strong> (Check this if your backend API is currently offline; it will simulate order creation and increment the order counter).</span>
              </label>
            </div>
          </div>
        </div>

        <h2 class="pay-h">Payment Method (Order Type)</h2>
        <div class="pay-options">
          <label class="pay-card" :class="{ selected: form.orderType === '0' }">
            <input v-model="form.orderType" type="radio" value="0" name="order_type_sel" />
            <div class="pay-text">
              <strong>Delivery COD (Cash on Delivery)</strong>
              <small>Order_Type: "0"</small>
            </div>
          </label>
          <label class="pay-card" :class="{ selected: form.orderType === '1' }">
            <input v-model="form.orderType" type="radio" value="1" name="order_type_sel" />
            <div class="pay-text">
              <strong>Paid Card</strong>
              <small>Order_Type: "1"</small>
            </div>
          </label>
        </div>

        <div v-if="apiError" class="api-error-card">
          <AlertCircle :size="18" class="err-ico" />
          <div class="err-content">
            <strong>Error placing order:</strong>
            <p>{{ apiError }}</p>
            <p class="err-hint">Note: If the backend API URL is not live yet, you can enable "Offline Demo Mode" in settings above to test order placement.</p>
          </div>
        </div>

        <button class="place" type="submit" :disabled="submitting">
          {{ submitting ? 'Placing order to API…' : `Place Order (${nextOrderLabel}) · ${formatPrice(cart.subtotal.value)}` }}
        </button>
      </form>

      <aside class="card summary">
        <h2>Order summary</h2>
        <ul>
          <li v-for="l in cart.state.lines" :key="l.id + l.note">
            <img :src="img(l.image)" :alt="l.name" @error="onImgError" />
            <div class="m">
              <strong>{{ l.name }}</strong>
              <span class="code-badge">Code: {{ productCodeFor(l) }}</span>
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
.checkout { max-width: 1100px; margin: 0 auto; padding: 24px 16px 56px; background: transparent; }
.title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; flex-wrap: wrap; gap: 10px; }
h1 { font-size: 1.9rem; font-weight: 700; color: var(--checkout-heading-text); }
.next-order-badge { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 6px 14px; border-radius: 999px; font-size: 13px; }
.layout { display: grid; gap: 20px; }
.card { background: var(--checkout-card-bg); border: 1px solid var(--checkout-card-border); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.head { display: flex; justify-content: space-between; align-items: center; }
h2 { font-size: 1.1rem; font-weight: 700; color: var(--checkout-heading-text); }
.chg { color: var(--background-color); font-weight: 600; text-decoration: underline; font-size: 14px; }
.where { font-size: 14px; color: var(--checkout-subheading-text); }
label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 600; color: var(--checkout-subheading-text); }
input, textarea { padding: 11px 14px; border-radius: 12px; border: 1px solid var(--checkout-input-border); background: var(--checkout-input-bg); color: var(--checkout-input-text); font-weight: 400; resize: none; }
input:focus, textarea:focus { border-color: var(--background-color); }
small { color: #b91c1c; font-weight: 500; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px; }
.grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 12px; }
.demo-config-box { border: 1px dashed var(--checkout-card-border); border-radius: 14px; padding: 12px; background: rgba(0,0,0,0.02); }
.config-toggle { width: 100%; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 600; color: #4b5563; background: transparent; cursor: pointer; padding: 4px 0; }
.cfg-title { display: flex; align-items: center; gap: 6px; }
.config-body { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(0,0,0,0.06); }
.mock-option { margin-top: 8px; }
.mock-label { display: flex; flex-direction: row; align-items: center; gap: 10px; font-size: 13px; cursor: pointer; color: #374151; }
.mock-label input { width: 16px; height: 16px; cursor: pointer; }
.pay-h { margin-top: 6px; }
.pay-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 4px; }
.pay-card { display: flex; flex-direction: row; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--checkout-card-border); border-radius: 12px; background: var(--checkout-payment-card-bg); cursor: pointer; transition: all 0.2s; }
.pay-card.selected { border-color: var(--background-color); box-shadow: 0 0 0 1px var(--background-color); }
.pay-card input { width: 18px; height: 18px; cursor: pointer; }
.pay-text { display: flex; flex-direction: column; }
.pay-text strong { font-size: 13px; color: var(--checkout-heading-text); }
.pay-text small { color: #6b7280; font-size: 11px; }
.pay { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--checkout-card-border); border-radius: 12px; background: var(--checkout-payment-card-bg); font-weight: 600; }
.radio { width: 16px; height: 16px; border-radius: 50%; border: 5px solid var(--background-color); }
.api-error-card { display: flex; gap: 10px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 14px; color: #991b1b; font-size: 13px; }
.err-ico { flex-shrink: 0; margin-top: 2px; }
.err-content p { margin: 4px 0; }
.err-hint { font-size: 12px; color: #b91c1c; font-style: italic; }
.place { padding: 14px; border-radius: 999px; background: var(--checkout-place-order-btn-bg); color: var(--checkout-place-order-btn-text); font-weight: 700; margin-top: 4px; cursor: pointer; }
.place:hover { opacity: .9; }
.place:disabled { opacity: .6; cursor: default; }
.summary ul { display: flex; flex-direction: column; gap: 12px; }
.summary li { display: flex; align-items: center; gap: 12px; font-size: 14px; }
.summary img { width: 52px; height: 52px; border-radius: 10px; object-fit: cover; }
.m { flex: 1; display: flex; flex-direction: column; }
.code-badge { font-size: 11px; color: #4b5563; font-family: monospace; background: rgba(0,0,0,0.05); padding: 1px 6px; border-radius: 4px; display: inline-block; width: fit-content; margin: 2px 0; }
.m small { color: #6b7280; font-weight: 400; }
.total { display: flex; justify-content: space-between; padding-top: 12px; border-top: 1px solid var(--checkout-card-border); font-size: 16px; }
.empty { align-items: center; text-align: center; padding: 40px 20px; }
.btn { display: inline-block; padding: 12px 24px; border-radius: 999px; background: var(--background-color); color: #fff; font-weight: 600; text-decoration: none; }
@media (min-width: 900px) { .layout { grid-template-columns: 1.4fr 1fr; align-items: start; } }
@media (max-width: 600px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } }
</style>