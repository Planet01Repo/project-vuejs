<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { site } from '@/data/site'
import { img } from '@/utils/assets'

const route = useRoute()
const isAdminRoute = computed(() => route.name === 'admin')
const hideFloatingWa = computed(() =>
  ['checkout', 'receipt', 'admin', 'order-status'].includes(route.name)
)
const pagePad = computed(() => (hideFloatingWa.value ? '' : 'has-sticky-basket'))
import AlertBanner from '@/components/AlertBanner.vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import FloatingButtons from '@/components/FloatingButtons.vue'
import LocationModal from '@/components/LocationModal.vue'
import CartDrawer from '@/components/CartDrawer.vue'
import ItemModal from '@/components/ItemModal.vue'
import Toast from '@/components/Toast.vue'
import WhatsAppButton from '@/components/WhatsAppButton.vue'

const bg = computed(() => {
  if (!site.background) return {}
  return {
    backgroundImage: `linear-gradient(rgba(253,246,236,0.92), rgba(253,246,236,0.96)), url("${img(site.background)}")`
  }
})
</script>

<template>
  <template v-if="isAdminRoute">
    <RouterView />
    <Toast />
  </template>
  <template v-else>
    <main class="page" :class="pagePad" :style="bg">
      <AlertBanner />
      <AppHeader />
      <RouterView />
      <AppFooter />
    </main>
    <FloatingButtons />
    <WhatsAppButton v-if="!hideFloatingWa" />
    <LocationModal />
    <CartDrawer />
    <ItemModal />
    <Toast />
  </template>
</template>

<style>
.page.has-sticky-basket {
  padding-bottom: calc(108px + env(safe-area-inset-bottom, 0px));
}
.page {
  position: relative;
  min-height: 100vh;
  background-color: var(--background-layout-color);
  background-size: cover;
  background-attachment: fixed;
  background-repeat: no-repeat;
  background-position: center top;
}
</style>