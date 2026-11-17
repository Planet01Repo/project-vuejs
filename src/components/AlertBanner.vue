<script setup>
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import StoreBadge from './StoreBadge.vue'
import { site } from '@/data/site'

const hidden = ref(sessionStorage.getItem('pgp_app_banner') === '1')
const close = () => { hidden.value = true; try { sessionStorage.setItem('pgp_app_banner', '1') } catch {} }
</script>

<template>
  <div v-if="!hidden" class="app-banner" role="alert">
    <div class="inner">
      <div class="label">DOWNLOAD<br />OUR APP</div>
      <div class="divider"></div>
      <a :href="site.playStore" target="_blank" rel="noopener" class="badge"><StoreBadge store="google" :height="34" /></a>
    </div>
    <button class="close" aria-label="Close" @click="close"><X :size="14" /></button>
  </div>
</template>

<style scoped>
.app-banner { position: relative; overflow: hidden; background: var(--background-color); color: var(--foreground-color); padding: 8px 16px; }
.inner { display: flex; align-items: center; justify-content: center; gap: 16px; position: relative; z-index: 10; }
.label { font-size: 14px; font-weight: 700; text-transform: uppercase; line-height: 1.25; letter-spacing: .5px; }
.divider { width: 2px; height: 28px; background: var(--foreground-color); opacity: .7; }
.badge { display: block; transition: transform .15s; }
.badge:hover { transform: scale(1.05); }
.close { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); z-index: 20; width: 26px; height: 26px; border-radius: 50%; background: var(--foreground-color); color: var(--background-color); display: flex; align-items: center; justify-content: center; transition: transform .15s; }
.close:hover { transform: translateY(-50%) scale(1.1); }
@media (min-width: 1024px) { .app-banner { display: none; } }
</style>
