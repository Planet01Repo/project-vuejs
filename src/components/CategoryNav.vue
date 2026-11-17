<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-vue-next'
import { categories } from '@/data/site'
import { img, onImgError, PLACEHOLDER } from '@/utils/assets'
import { ui } from '@/store/ui'

const props = defineProps({ activeId: { type: [Number, String], default: null } })
const emit = defineEmits(['select'])

const scroller = ref(null)
const canLeft = ref(false)
const canRight = ref(false)

function update() {
  const el = scroller.value
  if (!el) return
  canLeft.value = el.scrollLeft > 4
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}
const nudge = (dir) => scroller.value?.scrollBy({ left: dir * 300, behavior: 'smooth' })

// keep the active category visible inside the strip
watch(() => props.activeId, async (id) => {
  await nextTick()
  const el = scroller.value?.querySelector(`[data-cat="${id}"]`)
  const box = scroller.value
  if (!el || !box) return
  const target = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2
  box.scrollTo({ left: target, behavior: 'smooth' })
})

onMounted(() => { update(); window.addEventListener('resize', update) })
onBeforeUnmount(() => window.removeEventListener('resize', update))
</script>

<template>
  <nav class="cat-nav" aria-label="Menu categories">
    <div class="wrap">
      <div class="container">
        <button class="burger" aria-label="Open Category Menu" type="button" @click="ui.categoryMenuOpen = true"><LayoutGrid :size="20" /></button>
        <button v-show="canLeft" class="arrow left" aria-label="Scroll categories left" type="button" @click="nudge(-1)"><ChevronLeft class="ar-ico" /></button>

        <div ref="scroller" class="strip scrollbar-hide" @scroll.passive="update">
          <div v-for="c in categories" :key="c.id" :data-cat="c.id" class="cell">
            <button class="cat" :class="{ active: String(activeId) === String(c.id) }" type="button" @click="emit('select', c.id)">
              <div class="icon">
                <img :src="c.icon ? img(c.icon) : PLACEHOLDER" :alt="c.name" @error="onImgError" />
              </div>
              <span class="label">{{ c.name }}</span>
            </button>
          </div>
        </div>

        <button v-show="canRight" class="arrow right" aria-label="Scroll categories right" type="button" @click="nudge(1)"><ChevronRight class="ar-ico" /></button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.cat-nav { position: sticky; top: 0; z-index: 40; width: 100%; max-width: 100%; transition: all .5s ease-in-out; background: var(--category-list-bg); }
.wrap { width: 100%; background: var(--category-list-bg); }
.container { position: relative; width: 100%; margin: 0 auto; display: flex; align-items: center; }
.burger { display: flex; align-items: center; justify-content: center; padding: 8px; margin-right: 8px; margin-left: 8px; color: #1f2937; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 8px; flex: none; transition: background .15s; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
.burger:hover { background: #e5e7eb; } .burger:active { background: #d1d5db; }
.strip { display: flex; align-items: baseline; gap: 8px; overflow-x: auto; padding: 8px 20px; flex: 1; min-width: 0; transition: all .3s; scroll-behavior: smooth; }
.cell { transition: all .3s ease-out; }
.cat { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 16px; flex: none; width: 150px; max-width: 150px; text-align: center; border: 2px solid var(--category-list-item-border); color: var(--category-list-item-text); background: var(--category-list-item-bg); transition: all .3s ease-out; }
.cat:hover { transform: scale(1.02); color: var(--category-list-item-hover-text); background: var(--category-list-item-hover-bg); box-shadow: 0 0 0 2px var(--category-list-item-active-bg), 0 1px 2px rgba(0,0,0,.05); }
.cat:active { transform: scale(.98); }
.cat.active { background: var(--category-list-item-active-bg); color: var(--category-list-item-active-text); border-color: var(--category-list-item-active-border); }
.icon { width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; transition: all .3s; }
.cat:hover .icon { transform: scale(1.1); filter: drop-shadow(0 10px 8px rgba(0,0,0,.04)) drop-shadow(0 4px 3px rgba(0,0,0,.1)); }
.icon img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 4px 3px rgba(0,0,0,.07)) drop-shadow(0 2px 2px rgba(0,0,0,.06)); }
.label { font-size: 12px; font-weight: 600; line-height: 1.25; }

.arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 20; background: #fffafac2; color: #6b7280; border-radius: 50%; padding: 4px; display: flex; align-items: center; justify-content: center; transition: all .3s; left: 48px; }
.arrow.right { left: auto; right: 0; }
.arrow:hover { background: #fff; color: #111827; }
.ar-ico { width: 18px; height: 18px; }

@media (min-width: 640px) {
  .wrap { padding: 0 32px; }
  .burger { display: none; }
  .label { font-size: 14px; }
  .arrow { left: -20px; padding: 6px; } .arrow.right { left: auto; right: -20px; }
}
@media (min-width: 768px) {
  .wrap { padding: 0 40px; }
  .arrow { left: -30px; padding: 8px; } .arrow.right { left: auto; right: -30px; }
}
@media (min-width: 640px) { .container { max-width: 640px; } }
@media (min-width: 768px) { .container { max-width: 768px; } }
@media (min-width: 1024px) { .container { max-width: 1024px; } }
@media (min-width: 1280px) { .container { max-width: 1280px; } }
@media (min-width: 1536px) { .container { max-width: 1536px; } }
</style>
