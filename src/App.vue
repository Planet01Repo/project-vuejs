<script setup>
import { computed } from 'vue'
import { site } from '@/data/site'
import { img } from '@/utils/assets'
import AlertBanner from '@/components/AlertBanner.vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import FloatingButtons from '@/components/FloatingButtons.vue'
import LocationModal from '@/components/LocationModal.vue'
import CartDrawer from '@/components/CartDrawer.vue'
import SignInModal from '@/components/SignInModal.vue'
import ItemModal from '@/components/ItemModal.vue'
import Toast from '@/components/Toast.vue'
import WhatsAppButton from '@/components/WhatsAppButton.vue'

const bg = computed(() => ({ backgroundImage: `url("${img(site.background)}")` }))
</script>

<template>
  <main class="page" :style="bg">
    <AlertBanner />
    <AppHeader />
    <RouterView />
    <AppFooter />
  </main>
  <FloatingButtons />
  <WhatsAppButton />
  <LocationModal />
  <CartDrawer />
  <SignInModal />
  <ItemModal />
  <Toast />
</template>

<style>
.page { position: relative; min-height: 100vh; background-color: var(--background-layout-color); background-size: cover; background-attachment: fixed; background-repeat: no-repeat; }
</style>
