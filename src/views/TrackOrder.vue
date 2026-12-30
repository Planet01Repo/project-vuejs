<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { site } from '@/data/site'

const router = useRouter()
const orderId = ref('')
const error = ref('')

function submit() {
  error.value = ''
  const id = orderId.value.trim().toUpperCase()
  if (!id) {
    error.value = 'Enter your order number from your receipt (e.g. MT-8JWQND).'
    return
  }
  if (!/^MT-[A-Z0-9]+$/i.test(id)) {
    error.value = 'Order numbers look like MT-XXXXXX.'
    return
  }
  router.push({ name: 'order-status', params: { id } })
}
</script>

<template>
  <section class="track-page">
    <div class="card">
      <RouterLink to="/" class="back">← Back to menu</RouterLink>
      <h1>Track your order</h1>
      <p class="lead">
        Enter the order number from your confirmation screen or receipt. We deliver in
        <strong>{{ site.deliveryArea }}</strong>.
      </p>

      <form class="form" @submit.prevent="submit">
        <label>
          Order number
          <input
            v-model="orderId"
            type="text"
            inputmode="text"
            autocomplete="off"
            placeholder="MT-8JWQND"
            autocapitalize="characters"
          />
        </label>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <button class="btn" type="submit">View status</button>
      </form>

      <p class="help">
        Need help? Call or WhatsApp
        <a :href="'tel:' + site.phoneTel">{{ site.phone }}</a>.
      </p>
    </div>
  </section>
</template>

<style scoped>
.track-page {
  max-width: 520px;
  margin: 0 auto;
  padding: 24px 12px 64px;
  box-sizing: border-box;
}
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 22px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
h1 {
  font-size: 1.6rem;
  color: #1b4332;
}
.lead {
  font-size: 14px;
  line-height: 1.55;
  color: #4b5563;
}
.form label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}
input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  font-size: 16px;
  min-height: 48px;
}
.btn {
  width: 100%;
  margin-top: 8px;
  padding: 14px;
  border-radius: 999px;
  background: #f08a24;
  color: #fff;
  font-weight: 700;
  font-size: 16px;
  min-height: 48px;
  cursor: pointer;
}
.back,
.help a {
  color: #1b4332;
  font-weight: 700;
  text-decoration: underline;
}
.help {
  font-size: 13px;
  color: #6b7280;
}
.err {
  color: #b91c1c;
  font-size: 14px;
  font-weight: 600;
}
</style>