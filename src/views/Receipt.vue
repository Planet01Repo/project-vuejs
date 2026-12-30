<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { formatPrice } from '@/utils/assets'
import { site } from '@/data/site'
import { buildOrderWhatsAppUrl } from '@/utils/whatsappOrder'

const route = useRoute()
const order = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('montaro_last_order'))
  } catch {
    return null
  }
})
const when = computed(
  () => order.value && new Date(order.value.placedAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
)
const waLink = computed(() => (order.value ? buildOrderWhatsAppUrl(order.value) : ''))
</script>

<template>
  <section class="receipt">
    <div v-if="!order" class="card center">
      <p>No recent order found.</p>
      <RouterLink to="/" class="btn">Browse the menu</RouterLink>
    </div>

    <div v-else class="card">
      <span class="status">Order placed</span>
      <h1>Thank you, {{ order.customer.name }}!</h1>
      <p class="confirm-note">
        Your order <strong>#{{ order.id }}</strong> is received. We will contact you on the phone number you provided if we need anything.
      </p>
      <p class="muted">{{ when }}</p>
      <RouterLink class="track-link" :to="{ name: 'order-status', params: { id: route.query.order || order.id } }">Track order status</RouterLink>
      <RouterLink class="track-link secondary" :to="{ name: 'track-order' }">Look up another order</RouterLink>
      <p class="muted">We deliver in <strong>Naya Nazimabad, Karachi</strong> · {{ site.deliveryTime }}</p>

      <div class="meta">
        <div><small>Area</small><span>{{ order.branchName || site.deliveryArea }}</span></div>
        <div v-if="order.deliverySlot || order.customer.deliverySlot"><small>Delivery time</small><span>{{ order.deliverySlot || order.customer.deliverySlot }}</span></div>
        <div><small>Address</small><span>{{ order.customer.address }}</span></div>
        <div v-if="order.customer.mapUrl"><small>Pin Location</small><a :href="order.customer.mapUrl" target="_blank" rel="noopener noreferrer">Open Google Maps pin</a></div>
        <div><small>Phone</small><span>{{ order.customer.phone }}</span></div>
        <div v-if="order.customer.comments"><small>Notes</small><span>{{ order.customer.comments }}</span></div>
        <div><small>Payment</small><span>{{ order.payment }}</span></div>
      </div>

      <h3 class="items-heading">Your order</h3>
      <ul class="lines">
        <li v-for="l in order.lines" :key="l.id + l.note">
          <span>{{ l.qty }} × {{ l.name }}</span>
          <span>{{ formatPrice(l.price * l.qty) }}</span>
        </li>
      </ul>

      <div class="summary">
        <span>Total</span>
        <strong>{{ formatPrice(order.subtotal) }}</strong>
      </div>

      <a v-if="waLink" class="btn wa" :href="waLink" target="_blank" rel="noopener noreferrer">Optional: send order on WhatsApp</a>
      <p v-if="waLink" class="muted wa-hint">Opens WhatsApp with your order written out. You can edit or send it — or skip and we will still prepare your order.</p>
      <p class="muted foot-note">Need help? Call or WhatsApp <a :href="'tel:' + site.phoneTel">{{ site.phone }}</a>.</p>
      <RouterLink to="/" class="btn outline">Place another order</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.receipt {
  max-width: 680px;
  width: 100%;
  margin: 0 auto;
  padding: 32px 12px 56px;
  overflow-x: hidden;
  box-sizing: border-box;
}
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 100%;
  box-sizing: border-box;
}
.wa-hint { font-size: 13px; margin-top: -6px; }
.center { align-items: center; text-align: center; }
.status { align-self: flex-start; background: #22c55e; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; }
h1 { font-size: 1.5rem; font-weight: 800; color: #1b4332; }
.muted { color: #6b7280; font-size: 14px; }
.confirm-note { font-size: 14px; line-height: 1.55; color: #374151; }
.meta { display: grid; gap: 10px; background: #fdf6ec; border-radius: 14px; padding: 14px; font-size: 14px; }
.meta div { display: flex; flex-direction: column; }
.meta small { color: #6b7280; font-size: 12px; }
.items-heading { font-size: 14px; font-weight: 700; }
.lines { display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
.lines li { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb; }
.summary { display: flex; justify-content: space-between; font-size: 18px; }
.foot-note { font-size: 13px; }
a { text-decoration: underline; }
.btn { display: inline-block; padding: 12px 24px; border-radius: 999px; background: #f08a24; color: #fff; font-weight: 600; text-decoration: none; text-align: center; }
.btn.wa { background: #25d366; }
.btn.outline { background: transparent; color: #1b4332; border: 2px solid #1b4332; }
.track-link { color: #1b4332; font-weight: 700; text-decoration: underline; width: fit-content; }
.track-link.secondary { font-size: 13px; font-weight: 600; margin-top: -6px; }
.center .btn { align-self: center; }
</style>