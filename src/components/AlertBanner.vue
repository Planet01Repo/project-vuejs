<script setup>
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import { site } from '@/data/site'

const hidden = ref(sessionStorage.getItem('montaro_launch_banner') === '1')
const close = () => {
  hidden.value = true
  try {
    sessionStorage.setItem('montaro_launch_banner', '1')
  } catch {}
}
</script>

<template>
  <div v-if="!hidden" class="app-banner" role="alert">
    <div class="inner">
      <p class="label">
        <strong>Rs. 500 Chicken Tikka</strong>
        <span class="one-line">Free delivery · Naya Nazimabad · {{ site.deliveryTime }}</span>
      </p>
    </div>
    <button class="close" aria-label="Close" @click="close"><X :size="14" /></button>
  </div>
</template>

<style scoped>
.app-banner {
  position: relative;
  overflow: hidden;
  background: linear-gradient(90deg, #1b4332 0%, #2d6a4f 55%, #f08a24 100%);
  color: #fff;
  padding: 10px 16px;
}
.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 20px;
  position: relative;
  z-index: 10;
  text-align: center;
}
.label {
  margin: 0;
  font-size: 12px;
  line-height: 1.35;
  max-width: calc(100% - 40px);
}
.label strong {
  font-size: 13px;
  letter-spacing: 0.02em;
  margin-right: 6px;
}
.one-line {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  max-width: 100%;
  vertical-align: bottom;
  opacity: 0.95;
}
.app-banner {
  padding: 8px 40px 8px 12px;
}
.close {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 20;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #1b4332;
  display: flex;
  align-items: center;
  justify-content: center;
}
.close:hover {
  transform: translateY(-50%) scale(1.08);
}
</style>