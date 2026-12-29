<script setup>
import { Flame } from 'lucide-vue-next'
import { popularItems } from '@/data/site'
import PopularCard from './PopularCard.vue'
</script>

<template>
  <section id="popular" class="popular">
    <div class="block">
      <header class="head">
        <Flame class="fire" />
        <div class="titles">
          <h2 class="black-bold-header">Opening Special</h2>
          <p class="sub">Chicken tikka pizza in Naya Nazimabad</p>
        </div>
      </header>
      <div class="grid">
        <PopularCard v-for="it in popularItems" :key="it.id" :item="it" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.popular { scroll-margin-top: var(--scrollPaddingForMobile); }
.block { position: relative; padding: 8px; }
.head { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; width: 100%; }
.fire { width: 24px; height: 24px; flex: none; color: #f97316; fill: #fb923c; }
.titles { display: flex; flex-direction: column; min-width: 0; }
h2 { font-size: var(--category-heading-font-size); font-weight: 700; line-height: 1.25; cursor: pointer; font-family: var(--category-heading-font-family); }
.sub { font-size: 14px; line-height: 1.25; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
@media (min-width: 640px) { .popular { scroll-margin-top: var(--TopCartSpacing); } .block { padding: 16px; } .head { margin-bottom: 20px; } .fire { width: 28px; height: 28px; } .grid { gap: 12px; } }
@media (min-width: 768px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; } }
</style>
