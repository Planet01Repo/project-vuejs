<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Search } from 'lucide-vue-next'
import { allItems } from '@/data/site'

const model = defineModel({ type: String, default: '' })
const input = ref(null)
const focused = ref(false)

// Rotating "Search for <item>" hint, like the reference.
const names = computed(() => allItems().map((i) => (i.name.length > 18 ? i.name.slice(0, 18) + '..' : i.name)))
const pos = ref(0)
let t
onMounted(() => { t = setInterval(() => (pos.value = (pos.value + 1) % names.value.length), 2500) })
onBeforeUnmount(() => clearInterval(t))

const focus = () => input.value?.focus()
defineExpose({ focus })
</script>

<template>
  <div class="search-row">
    <form class="form" role="search" @submit.prevent="focus">
      <div class="box" :class="{ focus: focused }">
        <div class="lead" @click="focus"><Search :size="18" /></div>
        <div v-show="!model && !focused" class="hint" aria-hidden="true">
          <span>Search for</span>
          <Transition name="swap" mode="out-in"><span :key="pos" class="name">{{ names[pos] }}</span></Transition>
        </div>
        <label class="sr-only" for="menu-search">Search Items...</label>
        <input id="menu-search" ref="input" v-model="model" type="text" autocomplete="off" @focus="focused = true" @blur="focused = false" />
        <button class="go" type="submit" aria-label="Search menu"><Search :size="18" /></button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.search-row { margin-bottom: 24px; width: 100%; }
.form { position: relative; width: 100%; display: flex; justify-content: center; }
.box { position: relative; width: 100%; background: var(--search-bar-background-color, #fff); border: 2px solid var(--search-bar-border-color, #e5e7eb); border-radius: 999px; overflow: hidden; transition: all .5s ease-out; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
.box.focus { box-shadow: 0 10px 15px -3px rgba(204,62,39,.2), 0 4px 6px -4px rgba(204,62,39,.2); }
.lead { position: absolute; left: 0; top: 0; bottom: 0; width: 48px; display: flex; align-items: center; justify-content: center; z-index: 20; color: var(--search-bar-icon-text-color, #fff); cursor: pointer; }
.hint { position: absolute; left: 48px; top: 50%; transform: translateY(-50%); display: flex; align-items: center; gap: 4px; pointer-events: none; font-size: 14px; z-index: 0; color: var(--search-bar-placeholder-color); }
.name { display: inline-block; }
.swap-enter-active, .swap-leave-active { transition: all .3s; }
.swap-enter-from { opacity: 0; transform: translateY(8px); } .swap-leave-to { opacity: 0; transform: translateY(-8px); }
input { width: 100%; padding: 14px 56px 14px 48px; background: transparent; color: var(--search-bar-text-color, #1f2937); font-size: 14px; position: relative; z-index: 10; border: 0; }
.go { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); z-index: 10; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--search-bar-icon-bg-color, var(--background-color)); color: var(--search-bar-icon-text-color, #fff); transition: opacity .3s; }
.go:hover { opacity: .9; }
@media (min-width: 640px) { .lead { width: 56px; } .hint { left: 56px; font-size: 16px; } input { padding-left: 56px; font-size: 16px; } }
@media (min-width: 640px) { .search-row { margin-bottom: 8px; } }
@media (min-width: 768px) { .box { width: 400px; } }
@media (min-width: 1024px) { .box { width: 450px; } }
</style>
