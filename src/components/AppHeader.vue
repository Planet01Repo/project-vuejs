<script setup>
import { RouterLink } from 'vue-router'
import { MapPin, Phone, ShoppingBag, Menu } from 'lucide-vue-next'
import { site } from '@/data/site'
import { img, onImgError } from '@/utils/assets'
import { ui } from '@/store/ui'
import { cart } from '@/store/cart'
import PageMenu from './PageMenu.vue'
</script>

<template>
  <div class="header-wrap">
    <header class="header">
      <div class="rule"></div>
      <div class="bar">
        <RouterLink to="/" class="logo-link" :aria-label="site.name">
          <div class="logo"><img :src="img(site.logo)" :alt="`${site.name} — pizza delivery Naya Nazimabad Karachi`" @error="onImgError" /></div>
        </RouterLink>

        <div class="actions">
          <button class="pill branch" @click="ui.locationOpen = true" aria-label="Delivery area">
            <span class="ico"><MapPin :size="16" /></span>
            <span class="txt">
              <span class="small">Delivering to</span>
              <span class="big">{{ ui.branch.name }}</span>
            </span>
          </button>

          <a class="pill phone" :href="'tel:' + site.phoneTel" aria-label="Call us">
            <span class="ico"><Phone :size="16" /></span>
            <span class="big only-md">{{ site.phone }}</span>
          </a>

          <button class="round cart" aria-label="Open cart" @click="ui.cartOpen = true">
            <ShoppingBag :size="20" />
            <span v-if="cart.count.value" class="count">{{ cart.count.value }}</span>
          </button>

          <div class="menu-wrap">
            <button class="round page-btn" aria-label="Open menu" @click.stop="ui.pageMenuOpen = !ui.pageMenuOpen">
              <Menu :size="20" />
            </button>
            <PageMenu />
          </div>
        </div>
      </div>
    </header>
  </div>
</template>

<style scoped>
.header-wrap { width: 100%; position: relative; z-index: 10; }
.header { position: relative; width: 100%; padding: 8px 12px; background: var(--navbar-background); }
.rule { position: absolute; left: 0; right: 0; bottom: 0; height: 1px; pointer-events: none; background: linear-gradient(to right, transparent, rgba(27,67,50,.15), transparent); }
.bar { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px; max-width: 1800px; margin: 0 auto; }
.logo-link { display: block; flex: none; min-width: 0; }
.logo { position: relative; width: 130px; height: 58px; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: var(--navbar-logo-border-radius); background: rgba(0,0,0,.04); }
.logo img { width: 100%; height: 100%; object-fit: contain; }
.actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex: 1; }

.pill, .round { position: relative; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; cursor: pointer; overflow: hidden; transition: all .2s; }
.pill:hover, .round:hover { transform: scale(1.05); }
.pill:active, .round:active { transform: scale(.95); }
.pill { color: #fff; }
.branch { background: var(--navbar-branch-button-bg); border: var(--navbar-branch-border); border-radius: var(--navbar-branch-border-radius); }
.phone { background: #f08a24; border: 2px solid #f08a24; border-radius: var(--navbar-phone-button-border-radius); }
.ico { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; position: relative; z-index: 1; flex: none; color: #fff; background: rgba(0,0,0,.12); }
.txt { display: none; flex-direction: column; text-align: start; position: relative; z-index: 1; }
.small { font-size: 6px; font-weight: 700; color: var(--navbar-branch-text); text-transform: capitalize; line-height: 1.2; }
.big { font-size: 10px; font-weight: 700; color: var(--navbar-branch-text); text-transform: capitalize; white-space: nowrap; line-height: 1.3; }
.only-md { display: none; }

.round { border-radius: 1.5rem; }
.cart { background: var(--navbar-cart-button-bg); border: var(--navbar-cart-button-border); color: var(--navbar-cart-button-icon-color); overflow: visible; }
.count { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px; background: #f08a24; color: #fff; border: 1px solid #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.page-btn { background: var(--navbar-page-bar-button-bg); border: var(--navbar-page-bar-button-border); color: var(--navbar-page-bar-button-icon-color); }
.menu-wrap { position: relative; }

@media (min-width: 640px) {
  .header { padding: 10px 16px; }
  .bar { gap: 12px; }
  .actions { gap: 8px; }
  .pill { width: auto; height: auto; gap: 4px; padding: 4px 8px; }
  .small { font-size: 7px; }
  .round { width: 36px; height: 36px; }
}
@media (min-width: 768px) {
  .header { padding: 12px 24px; }
  .logo { width: 200px; height: 72px; }
  .pill { gap: 6px; padding: 6px 10px; }
  .txt { display: flex; }
  .only-md { display: block; }
  .big { font-size: 11px; }
}
@media (min-width: 1024px) {
  .header { padding: 12px 40px; }
  .bar { gap: 24px; }
  .actions { gap: 12px; }
  .pill { padding: 6px 12px; }
  .ico { width: 28px; height: 28px; }
  .small { font-size: 9px; }
  .big { font-size: 14px; }
  .round { width: 44px; height: 44px; }
}
</style>