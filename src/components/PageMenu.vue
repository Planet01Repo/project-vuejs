<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { House, FileText, CircleHelp, Truck, ScrollText, Phone, Smartphone } from 'lucide-vue-next'
import { site } from '@/data/site'
import { ui } from '@/store/ui'

const links = [
  { to: '/', title: 'Home', icon: House },
  { to: '/pages/privacy-policy', title: 'Privacy Policy', icon: FileText },
  { to: '/pages/faqs', title: 'FAQs', icon: CircleHelp },
  { to: '/pages/shipping-policy', title: 'Delivery Policy', icon: Truck },
  { to: '/pages/terms-and-conditions', title: 'Terms And Conditions', icon: ScrollText }
]
const close = () => (ui.pageMenuOpen = false)
const onDoc = (e) => { if (ui.pageMenuOpen && !e.target.closest('.menu-wrap')) close() }
onMounted(() => document.addEventListener('click', onDoc))
onBeforeUnmount(() => document.removeEventListener('click', onDoc))
</script>

<template>
  <Transition name="fade">
    <nav v-if="ui.pageMenuOpen" class="panel" aria-label="Pages">
      <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="item" @click="close">
        <span class="ic"><component :is="l.icon" :size="16" /></span>{{ l.title }}
      </RouterLink>
      <a class="item" :href="'tel:' + site.phoneTel" @click="close"><span class="ic"><Phone :size="16" /></span>{{ site.phone }}</a>
      <a class="item" :href="'https://wa.me/' + site.whatsapp" target="_blank" rel="noopener noreferrer" @click="close"><span class="ic"><Smartphone :size="16" /></span>WhatsApp order</a>
    </nav>
  </Transition>
</template>

<style scoped>
.panel { position: absolute; right: 0; top: calc(100% + 10px); z-index: 60; width: 260px; padding: 8px; background: var(--navbar-page-bar-content-bg); border-radius: 1rem; box-shadow: 0 10px 30px rgba(0,0,0,.18); border: 1px solid rgba(0,0,0,.06); }
.item { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: var(--navbar-page-bar-content-border-radius); color: var(--navbar-page-bar-content-text); font-size: 14px; font-weight: 500; transition: background .15s; }
.item:hover { background: var(--navbar-page-bar-content-hover-text-bg); }
.ic { width: 30px; height: 30px; border-radius: 50%; background: var(--navbar-page-bar-content-title-icon-bg); color: var(--navbar-page-bar-content-title-icon); display: flex; align-items: center; justify-content: center; flex: none; }
</style>
