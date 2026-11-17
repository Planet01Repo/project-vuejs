<script setup>
import { ref, computed } from 'vue'
import { formatPrice } from '@/utils/assets'
import { site } from '@/data/site'
import { CheckCircle2, ChevronDown, ChevronUp, Code2 } from 'lucide-vue-next'

const showPayload = ref(false)
const order = computed(() => {
  try { return JSON.parse(localStorage.getItem('pgp_last_order')) } catch { return null }
})
const when = computed(() => order.value && new Date(order.value.placedAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' }))
</script>

<template>
  <section class="receipt">
    <div v-if="!order" class="card center">
      <p>No recent order found.</p>
      <RouterLink to="/" class="btn">Browse the menu</RouterLink>
    </div>

    <div v-else class="card">
      <div class="status-row">
        <span class="status">Order Placed</span>
        <span v-if="order.mocked" class="mock-tag">Demo Mode</span>
      </div>

      <h1>Thank you, {{ order.customer.name }}!</h1>
      <p class="muted">Order <strong>#{{ order.id }}</strong> · {{ when }}</p>

      <div class="meta">
        <div><small>Branch / Location Code</small><span>{{ order.branchId || order.branch || '1' }}</span></div>
        <div v-if="order.targetUrl"><small>Delivered to API</small><span style="font-family: monospace; font-size: 12px;">{{ order.targetUrl }}</span></div>
        <div><small>Customer Address</small><span>{{ order.customer.address }}</span></div>
        <div><small>Customer Phone</small><span>{{ order.customer.phone }}</span></div>
        <div v-if="order.customer.comments"><small>Comments</small><span>{{ order.customer.comments }}</span></div>
        <div><small>Payment</small><span>{{ order.payment }}</span></div>
      </div>

      <h3 class="items-heading">Order Lines</h3>
      <ul class="lines">
        <li v-for="l in order.lines" :key="l.id + l.note">
          <div class="line-info">
            <span class="line-name">{{ l.qty }} × {{ l.name }}</span>
            <span class="line-code">Code: {{ l.productCode || l.id }}</span>
          </div>
          <span class="line-price">{{ formatPrice(l.price * l.qty) }}</span>
        </li>
      </ul>

      <div class="summary">
        <span>Order Total</span>
        <strong>{{ formatPrice(order.subtotal) }}</strong>
      </div>

      <!-- Collapsible API Payload Viewer for Demo -->
      <div v-if="order.payloadSent" class="payload-box">
        <button type="button" class="payload-toggle" @click="showPayload = !showPayload">
          <span><Code2 :size="15" /> View JSON Payload Sent to API</span>
          <ChevronUp v-if="showPayload" :size="15" />
          <ChevronDown v-else :size="15" />
        </button>
        <pre v-if="showPayload" class="payload-json">{{ JSON.stringify(order.payloadSent, null, 2) }}</pre>
      </div>

      <p class="muted foot-note">Need assistance? Contact <a :href="'tel:' + site.phone">{{ site.phone }}</a>.</p>
      <RouterLink to="/" class="btn">Place Another Order</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.receipt { max-width: 680px; margin: 0 auto; padding: 32px 16px 56px; }
.card { background: var(--receipt-card-bg); color: var(--receipt-card-text); border: 1px solid var(--receipt-card-border); border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
.center { align-items: center; text-align: center; }
.status-row { display: flex; align-items: center; gap: 8px; }
.status { background: #22c55e; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; }
.mock-tag { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
h1 { font-size: 1.5rem; font-weight: 800; margin: 2px 0; }
.muted { color: var(--receipt-card-muted-text); font-size: 14px; }
.meta { display: grid; gap: 10px; background: var(--receipt-summary-bg); border-radius: 14px; padding: 14px; font-size: 14px; }
.meta div { display: flex; flex-direction: column; }
.meta small { color: var(--receipt-card-muted-text); font-size: 12px; }
.items-heading { font-size: 14px; font-weight: 700; margin-top: 6px; }
.lines { display: flex; flex-direction: column; gap: 10px; font-size: 14px; }
.lines li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--receipt-divider); }
.line-info { display: flex; flex-direction: column; }
.line-name { font-weight: 600; }
.line-code { font-family: monospace; font-size: 11px; color: #6b7280; background: rgba(0,0,0,0.04); padding: 1px 6px; border-radius: 4px; width: fit-content; margin-top: 2px; }
.line-price { font-weight: 700; }
.summary { display: flex; justify-content: space-between; font-size: 18px; padding-top: 4px; }
.payload-box { border: 1px solid var(--receipt-card-border); border-radius: 12px; padding: 10px 14px; background: rgba(0,0,0,0.02); }
.payload-toggle { width: 100%; display: flex; justify-content: space-between; align-items: center; background: transparent; font-size: 13px; font-weight: 600; color: #374151; cursor: pointer; }
.payload-toggle span { display: flex; align-items: center; gap: 6px; }
.payload-json { margin-top: 10px; background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-size: 12px; overflow-x: auto; max-height: 250px; }
.foot-note { font-size: 13px; }
a { text-decoration: underline; }
.btn { align-self: flex-start; padding: 12px 24px; border-radius: 999px; background: var(--background-color); color: #fff; font-weight: 600; text-decoration: none; }
.center .btn { align-self: center; }
</style>