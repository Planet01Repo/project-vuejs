<script setup>
import { useRouter } from 'vue-router'
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-vue-next'
import { cart } from '@/store/cart'
import { ui } from '@/store/ui'
import { img, onImgError, formatPrice } from '@/utils/assets'

const router = useRouter()
const checkout = () => { ui.cartOpen = false; router.push('/checkout') }
</script>

<template>
  <Transition name="fade">
    <div v-if="ui.cartOpen" class="overlay end" @click.self="ui.cartOpen = false">
      <Transition name="slide-right" appear>
        <aside class="drawer" role="dialog" aria-modal="true" aria-label="Cart">
          <header class="head"><h2>Your Cart <span v-if="cart.count.value">({{ cart.count.value }})</span></h2><button aria-label="Close cart" @click="ui.cartOpen = false"><X :size="20" /></button></header>

          <div v-if="!cart.state.lines.length" class="empty">
            <ShoppingBag :size="44" />
            <p>Your cart is empty</p>
            <button class="link" @click="ui.cartOpen = false">Browse the menu</button>
          </div>

          <ul v-else class="lines">
            <li v-for="l in cart.state.lines" :key="l.id + l.note" class="line">
              <img :src="img(l.image)" :alt="l.name" @error="onImgError" />
              <div class="meta">
                <h3>{{ l.name }}</h3>
                <p v-if="l.description" class="d">{{ l.description }}</p>
                <p v-if="l.note" class="d">Note: {{ l.note }}</p>
                <span class="price">{{ formatPrice(l.price * l.qty) }}</span>
              </div>
              <div class="qty">
                <button :aria-label="`Decrease ${l.name}`" @click="cart.setQty(l, l.qty - 1)"><component :is="l.qty === 1 ? Trash2 : Minus" :size="14" /></button>
                <span>{{ l.qty }}</span>
                <button :aria-label="`Increase ${l.name}`" @click="cart.setQty(l, l.qty + 1)"><Plus :size="14" /></button>
              </div>
            </li>
          </ul>

          <footer v-if="cart.state.lines.length" class="sum">
            <div class="row"><span>Subtotal</span><strong>{{ formatPrice(cart.subtotal.value) }}</strong></div>
            <button class="checkout" @click="checkout">Proceed to Checkout</button>
          </footer>
        </aside>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.end { justify-content: flex-end; }
.drawer { width: 100%; max-width: 420px; height: 100%; background: #fff; color: var(--cart-drawer-text); display: flex; flex-direction: column; box-shadow: -10px 0 30px rgba(0,0,0,.2); }
.head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: var(--cart-drawer-header-bg); border-bottom: 1px solid #e5e7eb; }
.head h2 { font-size: 18px; font-weight: 700; }
.empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--cart-empty-text); }
.link { color: var(--cart-checkout-button-bg); font-weight: 600; text-decoration: underline; }
.lines { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.line { display: flex; gap: 12px; align-items: center; padding: 10px; background: var(--cart-item-card-bg); border: 1px solid var(--cart-item-card-border); border-radius: 14px; }
.line img { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; flex: none; }
.meta { flex: 1; min-width: 0; }
.meta h3 { font-size: 14px; font-weight: 700; color: var(--cart-item-title-color); }
.d { font-size: 12px; color: var(--cart-item-description-color); }
.price { display: inline-block; margin-top: 4px; font-size: 14px; font-weight: 700; color: var(--cart-item-price-color); }
.qty { display: flex; align-items: center; gap: 8px; background: var(--cart-item-quantity-bg); color: var(--cart-item-quantity-text); border-radius: 999px; padding: 4px; font-size: 14px; font-weight: 600; }
.qty button { width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
.sum { padding: 16px 20px 20px; border-top: 1px solid #e5e7eb; color: var(--cart-summary-text); }
.row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 16px; }
.checkout { width: 100%; padding: 14px; border-radius: 999px; background: var(--cart-checkout-button-bg); color: var(--cart-checkout-button-text); font-weight: 700; transition: opacity .15s; }
.checkout:hover { opacity: .9; }
</style>
