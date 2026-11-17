<script setup>
import { Plus } from 'lucide-vue-next'
import { img, onImgError, formatPrice, slugify } from '@/utils/assets'
import { ingredientIcons } from '@/data/site'
import { useRouter } from 'vue-router'
import { uiActions } from '@/store/ui'
import { cart } from '@/store/cart'

const props = defineProps({ item: { type: Object, required: true } })
const router = useRouter()
const open = () => router.push({ name: 'product', params: { slug: slugify(props.item.name) } })
const add = () => { cart.add(props.item); uiActions.notify(`${props.item.name} added to cart`) }
</script>

<template>
  <article class="card" @click="open">
    <div class="photo">
      <img :src="img(item.image)" :alt="item.name" loading="lazy" @error="onImgError" />
      <div v-if="item.tags?.length" class="tags">
        <div class="chips">
          <span v-for="t in item.tags" :key="t" class="chip"><img :src="img(ingredientIcons[t])" :alt="t" @error="onImgError" /></span>
        </div>
      </div>
    </div>
    <div class="info">
      <h3 class="title line-clamp-1">{{ item.name }}</h3>
      <div class="prices">
        <span v-if="item.from" class="from">From</span>
        <span v-if="item.oldPrice" class="old">{{ formatPrice(item.oldPrice) }}</span>
        <span class="now">{{ formatPrice(item.price) }}</span>
      </div>
    </div>
    <div class="add-wrap">
      <button class="add" :aria-label="`Add ${item.name} to cart`" @click.stop="add"><Plus :size="22" /></button>
    </div>
  </article>
</template>

<style scoped>
.card { position: relative; overflow: hidden; cursor: pointer; transition: all .3s ease-out; }
.card:hover { transform: scale(1.02); }
.photo { position: relative; width: 100%; aspect-ratio: 1 / 1; overflow: hidden; background: rgba(0,0,0,.05); border-radius: 24px; }
.photo > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease-in-out; }
.card:hover .photo > img { transform: scale(1.05); }
.tags { position: absolute; top: 6px; right: 6px; z-index: 10; display: flex; gap: 2px; }
.chips { display: flex; flex-direction: row; gap: 6px; align-items: center; background: rgba(255,255,255,.9); backdrop-filter: blur(4px); border-radius: 999px; padding: 4px 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,.1); border: 1px solid rgba(255,255,255,.5); }
.chip { position: relative; width: 20px; height: 20px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1px rgba(229,231,235,.5), 0 1px 2px rgba(0,0,0,.05); }
.chip img { width: 100%; height: 100%; object-fit: cover; }
.info { position: relative; padding: 10px 12px 14px; height: 76px; }
.title { font-weight: 800; color: var(--allItemsTextColor); font-size: 15px; line-height: 1.05; }
.prices { display: flex; align-items: center; gap: 4px; margin-top: 8px; }
.from { font-size: 13px; color: var(--item-price-text-color); }
.old { font-size: 10px; font-weight: 500; text-decoration: line-through; color: var(--item-price-text-color); }
.now { font-size: 12px; font-weight: 700; color: var(--item-price-text-color); background: var(--item-price-background); padding: 0 6px; border-radius: 8px; }
.add-wrap { position: absolute; right: 12px; bottom: 76px; z-index: 20; }
.add { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--addToCartBtnBgColor, var(--background-color)); color: var(--addToCartTextColor, var(--foreground-color)); box-shadow: 0 8px 18px rgba(0,0,0,.24); transition: all .2s; position: relative; }
.add:hover { transform: scale(1.05); box-shadow: 0 12px 22px rgba(0,0,0,.32); }
.add:active { transform: scale(.95); }
@media (min-width: 640px) {
  .tags { top: 12px; right: 12px; gap: 4px; }
  .info { padding: 20px 20px 24px; height: 100px; }
  .title { font-size: 20px; }
  .prices { gap: 6px; margin-top: 6px; }
  .old { font-size: 12px; } .now { font-size: 16px; }
  .add-wrap { right: 20px; bottom: 110px; }
  .add { width: 48px; height: 48px; box-shadow: 0 12px 24px rgba(0,0,0,.28); }
  .add:hover { box-shadow: 0 16px 30px rgba(0,0,0,.36); }
}
@media (min-width: 1024px) { .old { font-size: 14px; } .now { font-size: 18px; } }
</style>
