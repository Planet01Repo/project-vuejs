<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { X, Share2, Plus, Minus, Trash2, ArrowRight, Check } from 'lucide-vue-next'
import { ui, uiActions } from '@/store/ui'
import { cart } from '@/store/cart'
import { allItems } from '@/data/site'
import { img, onImgError, formatPrice, slugify } from '@/utils/assets'

const route = useRoute()
const router = useRouter()

const qty = ref(1)
const variantName = ref(null)
const picked = ref([])

const item = computed(() => ui.itemModal)
const variant = computed(() => item.value?.variants?.find((v) => v.name === variantName.value) || null)
const groups = computed(() => (item.value?.optionGroups || []).filter((g) => !g.variant || g.variant === variantName.value))
const basePrice = computed(() => variant.value?.price ?? item.value?.price ?? 0)
const baseOld = computed(() => variant.value?.oldPrice ?? item.value?.oldPrice ?? null)
const extras = computed(() => groups.value.flatMap((g) => g.options).filter((o) => picked.value.includes(o.name)).reduce((n, o) => n + o.price, 0))
const unit = computed(() => basePrice.value + extras.value)
const total = computed(() => unit.value * qty.value)

// The URL is the source of truth: /product/<slug> shows the modal on top of the menu.
watch(() => route.params.slug, (slug) => {
  if (route.name !== 'product') { ui.itemModal = null; return }
  const found = allItems().find((i) => slugify(i.name).toLowerCase() === String(slug).toLowerCase())
  if (found) ui.itemModal = found
  else router.replace('/')
}, { immediate: true })
watch(() => route.name, (n) => { if (n !== 'product') ui.itemModal = null })

watch(item, (it) => {
  qty.value = 1
  picked.value = []
  variantName.value = it?.variants?.[0]?.name ?? null
  document.documentElement.style.overflow = it ? 'hidden' : ''
})
watch(variantName, () => (picked.value = []))

function close() {
  if (window.history.state?.back === '/') router.back()
  else router.push('/')
}
function toggle(name) {
  const i = picked.value.indexOf(name)
  if (i === -1) picked.value.push(name); else picked.value.splice(i, 1)
}
function decrease() { if (qty.value > 1) qty.value--; else close() }

function add() {
  const it = item.value
  const id = [it.id, variantName.value, ...picked.value].filter(Boolean).join('|')
  cart.add({
    id,
    name: variantName.value ? `${it.name} (${variantName.value})` : it.name,
    image: it.image,
    price: unit.value,
    description: picked.value.join(', ') || it.description || '',
    productCode: variant.value?.productCode || variant.value?.ProductCode || it.productCode || it.ProductCode || it.code || '',
    taxAmt: it.taxAmt || it.OrdLineTaxAmt || 0
  }, qty.value)
  uiActions.notify(`${it.name} added to cart`)
  close()
}

async function share() {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title: item.value.name, url })
    else { await navigator.clipboard.writeText(url); uiActions.notify('Link copied') }
  } catch { /* share dialog dismissed */ }
}

const onKey = (e) => { if (e.key === 'Escape' && item.value) close() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' })
</script>

<template>
  <Transition name="fade">
    <div v-if="item" class="overlay backdrop" @click.self="close">
      <div class="modal" role="dialog" aria-modal="true" :aria-label="item.name">
        <!-- photo -->
        <div class="photo">
          <img :src="img(item.image)" :alt="item.name" @error="onImgError" />
          <div class="shade"></div>
          <h2 class="name gotham-black">{{ item.name }}</h2>
        </div>

        <!-- details -->
        <div class="panel">
          <header class="top">
            <div class="prices">
              <span class="now gotham-black">{{ formatPrice(basePrice) }}</span>
              <span v-if="baseOld" class="old gotham-black">{{ formatPrice(baseOld) }}</span>
            </div>
            <div class="actions">
              <button class="round" aria-label="Share" @click="share"><Share2 class="ico" /></button>
              <button class="round" aria-label="Close" @click="close"><X class="ico" /></button>
            </div>
          </header>

          <div class="scroll">
            <p v-if="item.description" class="desc">{{ item.description }}</p>

            <section v-if="item.variants?.length" class="block">
              <h3 class="label gotham-black">Choose an option</h3>
              <div class="variants" role="radiogroup" aria-label="Choose an option">
                <button v-for="v in item.variants" :key="v.name" class="variant" :class="{ on: v.name === variantName }" role="radio" :aria-checked="v.name === variantName" @click="variantName = v.name">
                  <span class="radio"><Check v-if="v.name === variantName" class="rk" /></span>
                  <span class="vt">
                    <span class="vn gotham-black">{{ v.name }}</span>
                    <span class="vp gotham-black">{{ formatPrice(v.price) }}</span>
                    <span v-if="v.oldPrice" class="vo gotham-black">{{ formatPrice(v.oldPrice) }}</span>
                  </span>
                </button>
              </div>
            </section>

            <section v-for="g in groups" :key="g.name + g.variant" class="group">
              <header class="gh">
                <h3 class="gotham-black">{{ g.name }}<template v-if="variantName"> ({{ variantName }})</template></h3>
                <span v-if="g.optional" class="opt">Optional</span>
              </header>
              <button v-for="o in g.options" :key="o.name" class="opt-row" :class="{ on: picked.includes(o.name) }" role="checkbox" :aria-checked="picked.includes(o.name)" @click="toggle(o.name)">
                <span class="box"><Check v-if="picked.includes(o.name)" class="ck" /></span>
                <span class="on-name">{{ o.name }}</span>
                <span class="on-price gotham-black">{{ formatPrice(o.price) }}</span>
              </button>
            </section>
          </div>

          <footer class="bar">
            <div class="qty">
              <button class="q-minus" :aria-label="qty > 1 ? 'Decrease quantity' : 'Remove'" @click="decrease"><component :is="qty > 1 ? Minus : Trash2" class="q-ico" /></button>
              <span class="q-num gotham-black">{{ qty }}</span>
              <button class="q-plus" aria-label="Increase quantity" @click="qty++"><Plus class="q-ico" /></button>
            </div>
            <button class="add gotham-black" @click="add">
              <span>{{ formatPrice(total) }}</span><span class="sep"></span><span>Add to Cart</span><ArrowRight class="arrow" />
            </button>
          </footer>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.backdrop { align-items: center; justify-content: center; padding: 8px; background: rgba(0, 0, 0, .55); }
.modal { width: 100%; max-width: 1100px; height: min(100%, 720px); display: grid; grid-template-columns: 45% 55%; background: #fff; border-radius: 32px; overflow: hidden; box-shadow: 0 25px 60px -12px rgba(0,0,0,.5); }

/* ---- photo ---- */
.photo { position: relative; overflow: hidden; background: #f3ece8; min-height: 0; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.shade { position: absolute; left: 0; right: 0; bottom: 0; height: 30%; background: linear-gradient(to bottom, rgba(70,70,70,.35), rgba(0,0,0,.85)); }
.name { position: absolute; left: 24px; right: 24px; bottom: 16px; color: #fff; font-size: 36px; line-height: 1.1; font-weight: 800; text-shadow: 0 2px 6px rgba(0,0,0,.35); }

/* ---- panel ---- */
.panel { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #fff; }
.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 24px 12px; }
.prices { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; }
.now { font-size: 36px; line-height: 1.1; font-weight: 800; color: #000; }
.old { font-size: 28px; line-height: 1.1; font-weight: 700; color: #6b7280; text-decoration: line-through; }
.actions { display: flex; gap: 10px; flex: none; }
.round { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; background: linear-gradient(135deg, #d9482b, #c23a22); box-shadow: 0 6px 14px rgba(204,62,39,.35); transition: transform .15s; }
.round:hover { transform: scale(1.06); } .round:active { transform: scale(.95); }
.ico { width: 22px; height: 22px; }

.scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 24px 20px; }
.desc { font-size: 17px; line-height: 1.55; color: #6b7280; padding-bottom: 18px; border-bottom: 1px solid #f0f0f0; }
.block { padding-top: 18px; }
.label { font-size: 17px; font-weight: 700; text-transform: uppercase; color: #111; margin-bottom: 12px; letter-spacing: 0; }

.variants { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.variant { display: flex; align-items: center; gap: 10px; text-align: left; padding: 12px; min-height: 84px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; transition: all .15s; }
.variant:hover { border-color: #e9a99d; }
.variant.on { border-color: #e48f80; background: #e8f5e9; }
.radio { flex: none; width: 22px; height: 22px; border-radius: 50%; border: 2px solid #9ca3af; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 2px #fff; }
.variant.on .radio { border-color: #1B4332; background: #1B4332; box-shadow: none; color: #fff; }
.rk { width: 14px; height: 14px; stroke-width: 3; }
.vt { display: flex; flex-direction: column; min-width: 0; }
.vn { font-size: 17px; font-weight: 700; color: #111; line-height: 1.2; }
.variant.on .vn { color: #1B4332; }
.vp { font-size: 15px; font-weight: 700; color: #111; line-height: 1.3; }
.vo { font-size: 10px; font-weight: 700; color: #111; text-decoration: line-through; }

.group { margin-top: 16px; padding: 10px; border: 1px solid #ececec; border-radius: 14px; box-shadow: 0 2px 8px rgba(0,0,0,.05); }
.gh { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px 18px; }
.gh h3 { font-size: 20px; font-weight: 700; color: #111; }
.opt { padding: 3px 14px; border-radius: 999px; font-size: 15px; font-weight: 600; color: #1B4332; background: #e8f5e9; border: 1px solid #c5e2cc; }
.opt-row { width: 100%; display: flex; align-items: center; gap: 14px; padding: 12px 14px; margin-top: 8px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; text-align: left; box-shadow: 0 1px 4px rgba(0,0,0,.04); transition: all .15s; }
.opt-row:first-of-type { margin-top: 0; }
.opt-row.on { border-color: #e48f80; background: #e8f5e9; }
.box { flex: none; width: 24px; height: 24px; border: 2px solid #d1d5db; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.opt-row.on .box { background: #1B4332; border-color: #1B4332; color: #fff; }
.ck { width: 14px; height: 14px; stroke-width: 3; }
.on-name { flex: 1; font-size: 17px; color: #111; }
.on-price { font-size: 17px; font-weight: 700; color: #111; }

/* ---- bottom bar ---- */
.bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 24px 16px; background: #fff; box-shadow: 0 -8px 20px rgba(0,0,0,.06); }
.qty { display: flex; align-items: center; gap: 0; border: 2px solid #c5e2cc; border-radius: 999px; background: #fff; padding: 3px; }
.qty button { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: transform .15s; }
.qty button:active { transform: scale(.92); }
.q-minus { background: #e8f5e9; color: #1B4332; }
.q-plus { background: #1B4332; color: #fff; }
.q-ico { width: 20px; height: 20px; }
.q-num { min-width: 48px; text-align: center; font-size: 18px; font-weight: 700; color: #111; }
.add { flex: 0 1 300px; display: flex; align-items: center; justify-content: center; gap: 14px; padding: 15px 18px; border-radius: 12px; background: linear-gradient(135deg, #d0412a, #be3720); color: #fff; font-size: 17px; font-weight: 700; box-shadow: 0 8px 18px rgba(204,62,39,.35); transition: all .15s; white-space: nowrap; }
.add:hover { filter: brightness(1.05); transform: translateY(-1px); } .add:active { transform: scale(.98); }
.sep { width: 1.5px; height: 20px; background: rgba(255,255,255,.85); }
.arrow { width: 22px; height: 22px; }

/* ---- tablet / mobile: stacked, full-screen sheet ---- */
@media (max-width: 767px) {
  .backdrop { padding: 0; align-items: flex-end; }
  .modal { height: 100%; max-height: 100%; border-radius: 0; grid-template-columns: 1fr; grid-template-rows: 230px minmax(0, 1fr); }
  .name { font-size: 26px; left: 16px; bottom: 12px; }
  .top { padding: 16px 16px 8px; }
  .now { font-size: 28px; } .old { font-size: 20px; }
  .round { width: 40px; height: 40px; } .ico { width: 18px; height: 18px; }
  .scroll { padding: 0 16px 16px; }
  .desc { font-size: 15px; }
  .variants { grid-template-columns: 1fr; }
  .variant { min-height: 0; }
  .bar { padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px)); gap: 10px; }
  .add { flex: 1; min-width: 0; font-size: 14px; padding: 14px 8px; gap: 8px; }
  .arrow { width: 18px; height: 18px; flex: none; }
  .sep { height: 16px; }
  .qty button { width: 36px; height: 36px; }
  .q-num { min-width: 36px; }
}
@media (min-width: 768px) and (max-width: 1023px) {
  .modal { grid-template-columns: 40% 60%; }
  .variants { grid-template-columns: 1fr; }
  .name { font-size: 28px; }
}
</style>
