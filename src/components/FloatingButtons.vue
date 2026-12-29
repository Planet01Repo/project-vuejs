<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShoppingBag } from 'lucide-vue-next'
import { cart } from '@/store/cart'
import { ui } from '@/store/ui'
import { formatPrice } from '@/utils/assets'

const route = useRoute()
const router = useRouter()

const hideChrome = computed(() =>
  ['checkout', 'receipt', 'admin', 'order-status'].includes(route.name)
)

const isHome = computed(() => ['home', 'product'].includes(route.name))

const openBasket = () => (ui.cartOpen = true)
</script>

<template>
  <Transition name="fade">
    <div v-if="!hideChrome && !isHome" class="back-wrap">
      <button class="back" type="button" @click="router.push('/')">← Back to menu</button>
    </div>
  </Transition>

  <Transition name="fade">
    <button
      v-if="!hideChrome && cart.count.value"
      class="sticky-basket"
      type="button"
      aria-label="Open order basket"
      @click="openBasket"
    >
      <span class="basket-icon">
        <ShoppingBag :size="22" />
        <span class="basket-count">{{ cart.count.value }}</span>
      </span>
      <span class="basket-text">
        <strong>View basket</strong>
        <small>{{ formatPrice(cart.subtotal.value) }}</small>
      </span>
    </button>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.back-wrap {
  position: fixed;
  top: calc(8px + env(safe-area-inset-top, 0px));
  left: 12px;
  z-index: 45;
}
.back {
  padding: 10px 14px;
  border-radius: 999px;
  background: #fff;
  color: #1b4332;
  font-weight: 700;
  font-size: 13px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  min-height: 44px;
}

.sticky-basket {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 55;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 16px;
  background: #f08a24;
  color: #fff;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.28);
  min-height: 52px;
  font-weight: 700;
}
.basket-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.basket-count {
  position: absolute;
  top: -10px;
  right: -12px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: #1b4332;
  color: #fff;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
}
.basket-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  text-align: left;
}
.basket-text strong {
  font-size: 14px;
}
.basket-text small {
  font-size: 12px;
  opacity: 0.95;
}

@media (min-width: 768px) {
  .sticky-basket {
    left: auto;
    right: 24px;
    bottom: 24px;
    width: auto;
    min-width: 220px;
    border-radius: 999px;
  }
}
</style>