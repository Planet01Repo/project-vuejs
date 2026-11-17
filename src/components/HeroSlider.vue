<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { banners } from '@/data/site'
import { img, onImgError } from '@/utils/assets'

const emit = defineEmits(['banner-click'])

const n = banners.length
// Track = real slides + a clone of the first one so the last -> first transition keeps sliding forward.
const slides = [...banners, banners[0]]
const index = ref(0)
const animate = ref(true)
const dragging = ref(false)
const dragX = ref(0)
const hovering = ref(false)
let timer = null
let startX = 0
let moved = false

const active = computed(() => index.value % n)
const trackStyle = computed(() => ({
  transform: `translateX(calc(${-index.value * 100}% + ${dragX.value}px))`,
  transition: animate.value && !dragging.value ? 'transform .5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none'
}))

function go(i) { animate.value = true; index.value = i }
function next() { go(index.value + 1) }
function prev() {
  if (index.value === 0) { animate.value = false; index.value = n; requestAnimationFrame(() => requestAnimationFrame(() => go(n - 1))) }
  else go(index.value - 1)
}
function onEnd() { if (index.value === n) { animate.value = false; index.value = 0 } }

const play = () => { stop(); timer = setInterval(() => { if (!hovering.value && !dragging.value) next() }, 5000) }
const stop = () => clearInterval(timer)
onMounted(play)
onBeforeUnmount(stop)

function down(e) { dragging.value = true; moved = false; startX = e.clientX ?? e.touches?.[0]?.clientX; dragX.value = 0 }
function move(e) {
  if (!dragging.value) return
  const x = e.clientX ?? e.touches?.[0]?.clientX
  dragX.value = x - startX
  if (Math.abs(dragX.value) > 6) moved = true
}
function up() {
  if (!dragging.value) return
  const d = dragX.value
  dragging.value = false; dragX.value = 0
  if (d < -50) next(); else if (d > 50) prev()
}
function clickSlide(b) { if (!moved && b.target) emit('banner-click', b.target) }
</script>

<template>
  <section class="slider animate-fade-in-up" @mouseenter="hovering = true" @mouseleave="hovering = false; up()"
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" aria-roledescription="carousel">
    <div class="track" :style="trackStyle" @transitionend="onEnd">
      <div v-for="(b, i) in slides" :key="i" class="slide" :class="{ clickable: b.target }" @click="clickSlide(b)">
        <img :src="img(b.src)" :alt="`Banner ${(i % n) + 1}`" draggable="false" data-wide="1" :class="{ on: i % n === active || (i === n && active === 0) }" :fetchpriority="i === 0 ? 'high' : 'auto'" @error="onImgError" />
      </div>
    </div>

    <button class="arrow left" aria-label="Previous slide" @click.stop="prev"><ChevronLeft class="ar-ico" /></button>
    <button class="arrow right" aria-label="Next slide" @click.stop="next"><ChevronRight class="ar-ico" /></button>

    <div class="dots">
      <button v-for="(b, i) in banners" :key="i" class="dot" :class="{ active: i === active }" :aria-label="`Go to slide ${i + 1}`" @click.stop="go(i)"></button>
    </div>

    <div class="payment-image animate-fade-in">
      <div class="glass-bg"></div>
      <div class="glass">
        <span class="sp">Secure Payments</span>
        <div class="cards">
          <div class="card"><svg viewBox="0 0 48 16" aria-label="Visa"><text x="24" y="13" text-anchor="middle" font-family="Poppins,sans-serif" font-style="italic" font-weight="800" font-size="15" fill="#1a1f71">VISA</text></svg></div>
          <div class="card"><svg viewBox="0 0 48 16" aria-label="Mastercard"><circle cx="19" cy="8" r="7" fill="#eb001b" /><circle cx="29" cy="8" r="7" fill="#f79e1b" opacity=".9" /></svg></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.slider { position: relative; z-index: 1; width: 94%; margin: 0 auto 4px; overflow: hidden; background: #f3f4f6; border-top: 1px solid var(--background-color); border-bottom: 1px solid var(--background-color); touch-action: pan-y; user-select: none; }
.track { display: flex; align-items: flex-start; will-change: transform; }
.slide { flex: none; width: 100%; position: relative; overflow: hidden; cursor: default; }
.slide.clickable { cursor: pointer; }
.slide img { width: 100%; height: auto; object-fit: contain; transform: scale(1.05); opacity: .8; transition: all .7s; }
.slide img.on { transform: scale(1); opacity: 1; }

.arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 20; background: #fffafac2; color: #6b7280; border-radius: 50%; padding: 4px; transition: all .3s; display: flex; }
.arrow:hover { background: #fff; color: #111827; }
.arrow.left { left: 4px; } .arrow.right { right: 4px; }
.ar-ico { width: 16px; height: 16px; }

.dots { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); z-index: 20; display: flex; gap: 4px; align-items: center; }
.dot { width: 4px; height: 4px; border-radius: 999px; background: rgba(0,0,0,.6); transition: all .3s; }
.dot:hover { background: rgba(0,0,0,.8); }
.dot.active { width: 16px; background: #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,.2); }

.payment-image { position: absolute; right: 0; bottom: 0; z-index: 20; animation-delay: .5s; }
.glass-bg { position: absolute; inset: -6px; z-index: -1; border-radius: 12px; backdrop-filter: blur(24px) saturate(4) brightness(.6); opacity: .6; -webkit-mask-image: radial-gradient(90% 90% at 60% 60%, #000 40%, transparent 100%); mask-image: radial-gradient(90% 90% at 60% 60%, #000 40%, transparent 100%); }
.glass { position: relative; overflow: hidden; border-top-left-radius: 2px; border: 1px solid rgba(255,255,255,.1); backdrop-filter: blur(2px) saturate(2.5) brightness(.28); background: rgba(0,0,0,.15); box-shadow: 0 8px 24px rgba(0,0,0,.5); display: flex; flex-direction: column; align-items: center; padding: 2px 4px; }
.glass::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgba(255,255,255,.09) 0%, transparent 35%); }
.sp { position: relative; color: #fff; font-weight: 800; font-size: .28rem; text-transform: uppercase; letter-spacing: .05em; text-shadow: 0 1px 2px rgba(0,0,0,.4); }
.cards { display: flex; gap: 2px; position: relative; }
.card { background: #fff; border-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,.2); padding: 2px; display: flex; align-items: center; justify-content: center; }
.card svg { width: 20px; height: 12px; }

@media (min-width: 640px) {
  .slider { width: 96%; }
  .arrow { padding: 6px; } .arrow.left { left: 8px; } .arrow.right { right: 8px; }
  .ar-ico { width: 20px; height: 20px; }
  .dots { bottom: 8px; gap: 6px; } .dot { width: 6px; height: 6px; } .dot.active { width: 24px; }
  .glass { padding: 6px 12px; border-top-left-radius: 6px; }
  .glass-bg { inset: -12px; border-radius: 16px; }
  .sp { font-size: .85rem; letter-spacing: .1em; }
  .cards { gap: 8px; }
  .card { padding: 8px; box-shadow: 0 2px 10px rgba(0,0,0,.2); }
  .card svg { width: 56px; height: 12px; transform: scale(1.5); }
}
@media (min-width: 768px) {
  .slider { margin: 24px auto; }
  .arrow { padding: 8px; } .arrow.left { left: 12px; } .arrow.right { right: 12px; }
  .ar-ico { width: 24px; height: 24px; }
  .dots { bottom: 16px; gap: 8px; } .dot { width: 8px; height: 8px; } .dot.active { width: 32px; }
  .glass { border-top-left-radius: 16px; padding: 6px 16px; }
  .card svg { height: 24px; }
}
@media (min-width: 1024px) {
  .slider { margin: 8px auto; }
  .arrow { padding: 10px; } .arrow.left { left: 16px; } .arrow.right { right: 16px; }
  .dots { bottom: 24px; gap: 12px; } .dot { width: 10px; height: 10px; } .dot.active { width: 40px; }
  .glass { padding: 6px 20px; }
}
</style>
