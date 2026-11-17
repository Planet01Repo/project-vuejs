<script setup>
import { X } from 'lucide-vue-next'
import { categories } from '@/data/site'
import { img, onImgError, PLACEHOLDER } from '@/utils/assets'
import { ui } from '@/store/ui'

const props = defineProps({ activeId: { type: [Number, String], default: null } })
const emit = defineEmits(['select'])
const pick = (id) => { ui.categoryMenuOpen = false; emit('select', id) }
</script>

<template>
  <Transition name="fade">
    <div v-if="ui.categoryMenuOpen" class="overlay" @click.self="ui.categoryMenuOpen = false">
      <Transition name="slide-left" appear>
        <aside class="drawer" role="dialog" aria-modal="true" aria-label="Categories">
          <header><h2>Menu</h2><button aria-label="Close" @click="ui.categoryMenuOpen = false"><X :size="20" /></button></header>
          <ul>
            <li v-for="c in categories" :key="c.id">
              <button :class="{ on: String(activeId) === String(c.id) }" @click="pick(c.id)">
                <img :src="c.icon ? img(c.icon) : PLACEHOLDER" :alt="c.name" @error="onImgError" /><span>{{ c.name }}</span>
              </button>
            </li>
          </ul>
        </aside>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.drawer { width: 82%; max-width: 320px; height: 100%; background: #fff; display: flex; flex-direction: column; box-shadow: 10px 0 30px rgba(0,0,0,.2); }
header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #e5e7eb; }
h2 { font-size: 18px; font-weight: 700; }
ul { overflow-y: auto; padding: 8px; }
button.on, li button:hover { background: var(--category-list-item-active-bg); }
li button { width: 100%; display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 12px; text-align: left; font-weight: 600; font-size: 14px; color: var(--category-list-item-text); border: 2px solid transparent; transition: background .15s; }
li button.on { border-color: var(--category-list-item-active-border); }
li img { width: 40px; height: 40px; object-fit: contain; flex: none; }
</style>
