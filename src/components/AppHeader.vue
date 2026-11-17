<script setup>
import { RouterLink } from 'vue-router'
import { MapPin, Phone, ChevronDown, User, ShoppingBag, Menu, LogOut } from 'lucide-vue-next'
import { site } from '@/data/site'
import { img, onImgError } from '@/utils/assets'
import { ui, uiActions } from '@/store/ui'
import { cart } from '@/store/cart'
import PageMenu from './PageMenu.vue'

const signOut = () => { ui.user = null; uiActions.persist(); uiActions.notify('Signed out') }
const onProfile = () => (ui.user ? signOut() : (ui.signInOpen = true))
</script>

<template>
  <div class="header-wrap">
    <header class="header">
      <div class="rule"></div>
      <div class="bar">
        <RouterLink to="/" class="logo-link" :aria-label="site.name">
          <div class="logo"><img :src="img(site.logo)" :alt="site.name" @error="onImgError" /></div>
        </RouterLink>

        <div class="actions">
          <button class="pill branch" @click="ui.locationOpen = true" aria-label="Change location">
            <span class="ico"><MapPin :size="16" /></span>
            <span class="txt">
              <span class="small">Change Location</span>
              <span class="big">{{ ui.branch.name }}</span>
            </span>
            <ChevronDown :size="14" class="chev" />
          </button>

          <a class="pill phone" :href="'tel:' + site.phone" aria-label="Call us">
            <span class="ico"><Phone :size="16" /></span>
            <span class="big only-md">{{ site.phone }}</span>
          </a>

          <button class="profile" @click="onProfile" :aria-label="ui.user ? 'Sign out' : 'Sign in'">
            <component :is="ui.user ? LogOut : User" :size="18" />
            <span class="only-md">{{ ui.user ? ui.user.name || 'Sign Out' : 'Sign In' }}</span>
          </button>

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
.rule { position: absolute; left: 0; right: 0; bottom: 0; height: 1px; pointer-events: none; background: linear-gradient(to right, transparent, rgba(0,0,0,.1), transparent); }
.bar { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px; max-width: 1800px; margin: 0 auto; }
.logo-link { display: block; flex: none; min-width: 0; }
.logo { position: relative; width: 120px; height: 54px; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: var(--navbar-logo-border-radius); }
.logo img { width: 100%; height: 100%; object-fit: contain; }
.actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex: 1; }

.pill, .profile, .round { position: relative; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; cursor: pointer; overflow: hidden; transition: all .2s; }
.pill:hover, .profile:hover, .round:hover { transform: scale(1.05); }
.pill:active, .profile:active, .round:active { transform: scale(.95); }
.pill { color: #fff; }
.branch { background: var(--navbar-branch-button-bg); border: var(--navbar-branch-border); border-radius: var(--navbar-branch-border-radius); }
.branch:hover { background: var(--navbar-branch-hover-bg); border: var(--navbar-branch-hover-border); }
.phone { background: var(--navbar-phone-button-bg); border: var(--navbar-phone-button-border); border-radius: var(--navbar-phone-button-border-radius); }
.phone:hover { background: var(--navbar-phone-button-hover-bg); border: var(--navbar-phone-button-hover-border); }
.ico { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; position: relative; z-index: 1; flex: none; color: #fff; background: var(--navbar-branch-icon-color-bg); }
.txt { display: none; flex-direction: column; text-align: start; position: relative; z-index: 1; }
.small { font-size: 6px; font-weight: 700; color: var(--navbar-branch-text); text-transform: capitalize; line-height: 1.2; }
.big { font-size: 10px; font-weight: 700; color: var(--navbar-branch-text); text-transform: capitalize; white-space: nowrap; line-height: 1.3; }
.chev { display: none; }
.only-md { display: none; }

.profile { background: var(--navbar-profile-button-bg); border: var(--navbar-profile-button-border); border-radius: var(--navbar-profile-button-border-radius); color: var(--navbar-profile-button-text); gap: 8px; font-weight: 600; white-space: nowrap; }
.round { border-radius: 1.5rem; }
.cart { background: var(--navbar-cart-button-bg); border: var(--navbar-cart-button-border); color: var(--navbar-cart-button-icon-color); overflow: visible; }
.count { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px; background: var(--navbar-cart-button-text-bg); color: var(--navbar-cart-icon-color); border: 1px solid #cc3e27; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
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
  .logo { width: 180px; height: 80px; }
  .pill { gap: 6px; padding: 6px 10px; }
  .txt { display: flex; }
  .chev { display: block; position: relative; z-index: 1; }
  .only-md { display: block; }
  .big { font-size: 11px; }
  .profile { width: auto; height: auto; padding: 8px 12px; font-size: 14px; }
}
@media (min-width: 1024px) {
  .header { padding: 12px 40px; }
  .bar { gap: 24px; }
  .actions { gap: 12px; }
  .pill { padding: 6px 12px; }
  .ico { width: 28px; height: 28px; }
  .small { font-size: 9px; }
  .big { font-size: 14px; }
  .profile { padding: 10px 16px; font-size: 16px; }
  .round { width: 44px; height: 44px; }
}
@media (min-width: 768px) and (max-width: 1023px) { .ico { width: 24px; height: 24px; } }
</style>
