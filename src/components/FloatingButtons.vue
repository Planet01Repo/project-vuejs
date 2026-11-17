<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronUp, Search, ArrowLeft } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const y = ref(0)
const onScroll = () => (y.value = window.scrollY)
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const isHome = computed(() => ['home', 'product'].includes(route.name))
const showTop = computed(() => y.value > 400)
const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
const toSearch = () => { toTop(); setTimeout(() => document.getElementById('menu-search')?.focus({ preventScroll: true }), 450) }
</script>

<template>
  <Transition name="fade">
    <div v-if="!isHome" class="back-wrap">
      <button class="back" @click="router.push('/')">
        <span class="shine"><span class="shine-bar"></span></span>
        <ArrowLeft :size="14" class="rel" />
        <span class="rel label"><span>Back to</span> <span>Menu</span></span>
        <span class="dot"></span>
      </button>
    </div>
  </Transition>

  <Transition name="fade">
    <button v-if="showTop" class="top" aria-label="Scroll to top" @click="toTop"><ChevronUp class="top-ico" /></button>
  </Transition>

  <Transition name="fade">
    <button v-if="isHome && showTop" class="srch" aria-label="Search menu" @click="toSearch"><Search :size="20" /></button>
  </Transition>
</template>

<style scoped>
.top, .srch { position: fixed; z-index: 50; display: flex; align-items: center; justify-content: center; background: var(--background-color); color: var(--foreground-color); border-radius: 16px; box-shadow: 0 10px 15px -3px rgba(0,0,0,.2); transition: all .5s ease-in-out; }
.top { bottom: 16px; right: 16px; width: 44px; height: 44px; }
.top-ico { width: 24px; height: 24px; }
.srch { bottom: 16px; left: 16px; width: 52px; height: 52px; }
.top:active, .srch:active { transform: scale(.95); }
.back-wrap { position: fixed; bottom: 2%; right: 16px; z-index: 50; }
.back { position: relative; display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: linear-gradient(to right, #e11d48, #dc2626, #be123c); color: #fff; font-weight: 700; font-size: 12px; border-radius: 999px; box-shadow: 0 10px 15px -3px rgba(244,63,94,.4); transition: all .3s; }
.back:hover { transform: scale(1.05); }
.shine { position: absolute; inset: 0; overflow: hidden; border-radius: 999px; }
.shine-bar { position: absolute; left: -100%; top: 0; height: 100%; width: 50%; background: linear-gradient(to right, transparent, rgba(255,255,255,.3), transparent); transform: skewX(12deg); }
.back:hover .shine-bar { animation: shine .7s ease; }
.rel { position: relative; }
.label { font-weight: 800; letter-spacing: .025em; }
.dot { position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; border-radius: 50%; background: #facc15; box-shadow: 0 1px 2px rgba(250,204,21,.5); animation: pulse 2s infinite; }
@media (min-width: 640px) { .top { bottom: 24px; } .top-ico { width: 32px; height: 32px; } .srch { bottom: 16px; } .back { padding: 8px 12px; gap: 6px; } }
</style>
