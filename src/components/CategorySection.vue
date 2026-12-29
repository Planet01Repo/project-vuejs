<script setup>
import { img, onImgError } from '@/utils/assets'
import ItemCard from './ItemCard.vue'

defineProps({ category: { type: Object, required: true } })
const emit = defineEmits(['banner-click'])
</script>

<template>
  <section :id="`cat-${category.id}`" class="section" :data-cat="category.id">
    <div class="outer">
      <div class="banner" @click="emit('banner-click', category)">
        <img :src="img(category.banner)" :alt="category.name" loading="lazy" data-wide="1" @error="onImgError" />
      </div>
      <div v-if="category.items.length" class="grid">
        <ItemCard v-for="(it, i) in category.items" :key="it.id" :item="it" :delay="i * 50" />
      </div>
      <p v-else class="empty">{{ category.comingSoonNote || `Menu items for ${category.name} are coming soon.` }}</p>
    </div>
  </section>
</template>

<style scoped>
.section { margin-bottom: 12px; scroll-margin-top: var(--scrollPaddingForMobile); }
.outer { position: relative; padding: 6px 8px; }
.banner { position: relative; border-radius: 22px; overflow: hidden; margin-bottom: 14px; height: clamp(110px, 18vw, 210px); border: 1px solid rgba(27,67,50,.12); }
.banner img { width: 100%; height: 100%; object-fit: cover; cursor: pointer; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding-top: 6px; }
.empty { text-align: center; font-size: 14px; color: #6b7280; padding: 16px 0 24px; }
@media (min-width: 640px) { .section { margin-bottom: 18px; scroll-margin-top: var(--TopCartSpacing); } .outer { padding: 10px 16px; } .banner { margin-bottom: 16px; } .grid { gap: 10px; } }
@media (min-width: 768px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; } }
@media (min-width: 1024px) { .grid { gap: 14px; } }
@media (min-width: 1280px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
