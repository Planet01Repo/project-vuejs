<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { formatPrice } from '@/utils/assets'
import { site } from '@/data/site'
import { getLocalOrder } from '@/utils/localOrders'
import { readJsonResponse } from '@/utils/apiResponse'

const props = defineProps({ id: { type: String, required: true } })

const order = ref(null)
const loading = ref(true)
const error = ref('')

const history = computed(() => order.value?.history || [])

function statusLabel(status) {
  return String(status || 'pending')
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

async function loadOrder() {
  loading.value = true
  error.value = ''
  order.value = null
  let found = false
  try {
    const res = await fetch(`/api/orders/${encodeURIComponent(props.id)}`)
    const data = await readJsonResponse(res)
    if (res.ok && data?.id) {
      order.value = {
        ...data,
        statusLabel: data.statusLabel || statusLabel(data.status)
      }
      found = true
    }
  } catch {
    /* fall back to local storage */
  }

  if (!found) {
    const local = getLocalOrder(props.id)
    if (local) {
      order.value = {
        ...local,
        statusLabel: local.statusLabel || statusLabel(local.status)
      }
      found = true
    }
  }

  if (!found) {
    error.value =
      'Order not found. Check the order number (e.g. MT-8JWQND) or use Track order from the footer.'
  }
  loading.value = false
}

onMounted(loadOrder)
watch(() => props.id, loadOrder)
</script>

<template>
  <section class="status-page">
    <div class="card">
      <RouterLink to="/" class="back">← Back to menu</RouterLink>
      <h1>Order Status</h1>

      <p v-if="loading" class="muted">Loading order…</p>
      <p v-else-if="error" class="err">{{ error }}</p>

      <template v-else-if="order">
        <div class="status-row">
          <span class="pill">{{ order.statusLabel }}</span>
          <button class="refresh" @click="loadOrder">Refresh</button>
        </div>
        <p class="muted">Order <strong>#{{ order.id }}</strong> · {{ order.payment }}</p>
        <p v-if="order.deliverySlot" class="muted">Delivery: {{ order.deliverySlot }}</p>
        <p class="muted">Need help? WhatsApp or call <a :href="'tel:' + site.phoneTel">{{ site.phone }}</a>.</p>

        <div class="meta">
          <div><small>Name</small><span>{{ order.customer.name }}</span></div>
          <div><small>Phone</small><span>{{ order.customer.phone }}</span></div>
          <div><small>Address</small><span>{{ order.customer.address }}</span></div>
          <div v-if="order.customer.mapUrl"><small>Pin</small><a :href="order.customer.mapUrl" target="_blank" rel="noopener noreferrer">Open Google Maps pin</a></div>
        </div>

        <h2>Items</h2>
        <ul class="lines">
          <li v-for="line in order.lines" :key="line.id + line.name">
            <span>{{ line.qty }} × {{ line.name }}</span>
            <strong>{{ formatPrice(line.price * line.qty) }}</strong>
          </li>
        </ul>
        <div class="total"><span>Total</span><strong>{{ formatPrice(order.subtotal) }}</strong></div>

        <h2>Status updates</h2>
        <ol class="timeline">
          <li v-for="item in history" :key="item.at + item.status">
            <strong>{{ item.note || item.status }}</strong>
            <span>{{ new Date(item.at).toLocaleString('en-PK') }}</span>
          </li>
        </ol>
      </template>
    </div>
  </section>
</template>

<style scoped>
.status-page { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
.card { background: #fff; border: 1px solid #e5e7eb; border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
h1 { font-size: 1.7rem; color: #1b4332; }
h2 { font-size: 1rem; color: #1b4332; margin-top: 8px; }
.back, a { color: #1b4332; text-decoration: underline; font-weight: 700; }
.muted { color: #6b7280; font-size: 14px; }
.err { color: #b91c1c; }
.status-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.pill { display: inline-flex; padding: 6px 14px; border-radius: 999px; background: #f08a24; color: #fff; font-weight: 800; }
.refresh { padding: 8px 14px; border-radius: 999px; background: #1b4332; color: #fff; font-weight: 700; }
.meta { display: grid; gap: 10px; background: #fdf6ec; border-radius: 14px; padding: 14px; font-size: 14px; }
.meta div { display: flex; flex-direction: column; }
.meta small { color: #6b7280; font-size: 12px; }
.lines { display: grid; gap: 8px; font-size: 14px; }
.lines li, .total { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
.total { border: 0; font-size: 18px; padding-top: 4px; }
.timeline { display: grid; gap: 10px; padding-left: 18px; }
.timeline li { color: #374151; }
.timeline span { display: block; font-size: 12px; color: #6b7280; margin-top: 2px; }
</style>
