<script setup>
import { img, onImgError, formatPrice, slugify } from '@/utils/assets'
import { useRouter } from 'vue-router'
import { uiActions } from '@/store/ui'
import { cart } from '@/store/cart'

const props = defineProps({ item: { type: Object, required: true }, delay: { type: Number, default: 0 } })
const router = useRouter()
const open = () => router.push({ name: 'product', params: { slug: slugify(props.item.name) } })
const add = () => { cart.add(props.item); uiActions.notify(`${props.item.name} added to cart`) }
</script>

<template>
  <article class="card" :style="{ animationDelay: delay + 'ms' }" @click="open">
    <div class="photo">
      <img :src="img(item.image)" :alt="item.name" loading="lazy" @error="onImgError" />
      <div v-if="item.discount" class="badge-wrap"><span class="badge">{{ item.discount }}% OFF</span></div>
    </div>
    <div class="body">
      <h3 class="title gotham-black line-clamp-2">{{ item.name }}</h3>
      <p class="desc line-clamp-2">{{ item.description }}</p>
      <div class="foot">
        <div class="price">
          <span v-if="item.oldPrice" class="old">{{ formatPrice(item.oldPrice) }}</span>
          <span class="now">{{ formatPrice(item.price) }}</span>
        </div>
        <button class="atc gotham-black" @click.stop="add">ADD TO CART</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card { position: relative; background: var(--allItemsBackground); border-radius: 1rem; overflow: hidden; transition: all .3s; cursor: pointer; border: 1px solid #9ca3af; display: flex; flex-direction: column; height: 100%; animation: fade-in-up .5s ease-out both; }
.photo { position: relative; aspect-ratio: 1 / 1; overflow: hidden; background: #f9fafb; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease-in-out; }
.card:hover .photo img { transform: scale(1.05); }
.badge-wrap { position: absolute; top: 8px; right: 8px; z-index: 10; }
.badge { padding: 2px 8px; font-size: 9px; font-weight: 700; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,.05); background: var(--discount-background); color: var(--discount-color); display: inline-block; }
.body { padding: 6px; display: flex; flex-direction: column; flex-grow: 1; }
.title { font-weight: 700; font-size: 19px; line-height: 1.375; min-height: 1.75rem; color: var(--allItemsHeadingTextColor); }
.desc { font-size: 9px; font-weight: 500; line-height: 1.625; margin-top: 2px; min-height: 1.5rem; color: var(--allItemsDescriptionTextColor); }
.foot { margin-top: auto; padding-top: 4px; }
.price { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: flex-end; background: var(--item-price-background); padding: 3px 6px; border-radius: 999px; }
.old { font-size: 13px; line-height: 1; text-decoration: line-through; font-weight: 500; color: var(--item-price-text-color); }
.now { font-size: 13px; line-height: 1; font-weight: 800; color: var(--item-price-text-color); }
.atc { display: flex; align-items: center; justify-content: center; width: 100%; margin-top: 8px; padding: 10px 0; border-radius: 999px; font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: .05em; line-height: 1; background: var(--addToCartBtnBgColor, var(--background-color)); color: var(--addToCartTextColor, var(--foreground-color)); transition: all .2s; }
.atc:hover { opacity: .9; } .atc:active { transform: scale(.97); }
@media (min-width: 640px) {
  .card { border-radius: 1.5rem; }
  .badge { padding: 4px 10px; font-size: 11px; }
  .body { padding: 8px; }
  .title { min-height: 2.5rem; }
  .desc { font-size: 12px; margin-top: 4px; min-height: 2.25rem; }
  .foot { padding-top: 8px; }
  .price { gap: 6px; padding: 5px 8px; }
  .old, .now { font-size: 18px; }
  .atc { margin-top: 12px; padding: 14px 0; font-size: 14px; }
}
</style>
