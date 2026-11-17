<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import HeroSlider from '@/components/HeroSlider.vue'
import CategoryNav from '@/components/CategoryNav.vue'
import CategoryDrawer from '@/components/CategoryDrawer.vue'
import SearchBar from '@/components/SearchBar.vue'
import PopularSection from '@/components/PopularSection.vue'
import CategorySection from '@/components/CategorySection.vue'
import ItemCard from '@/components/ItemCard.vue'
import { categories, allItems } from '@/data/site'

const query = ref('')
const activeId = ref(categories[0].id)
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return allItems().filter((i) => (i.name + ' ' + (i.description || '')).toLowerCase().includes(q))
})
const searching = computed(() => query.value.trim().length > 0)

function scrollToCategory(id) {
  const el = document.getElementById(id === 'popular' ? 'popular' : `cat-${id}`)
  if (!el) return
  query.value = ''
  // wait a tick so the sections are back in the DOM if we were showing search results
  requestAnimationFrame(() => document.getElementById(el.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  if (id !== 'popular') activeId.value = id
}
function onBanner(target) { scrollToCategory(target === 'first' ? 'popular' : target) }

// scroll-spy: highlight the category whose section is currently at the top
let ticking = false
function spy() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    let current = categories[0].id
    for (const c of categories) {
      const el = document.getElementById(`cat-${c.id}`)
      if (el && el.getBoundingClientRect().top <= 160) current = c.id
    }
    activeId.value = current
  })
}
onMounted(() => window.addEventListener('scroll', spy, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', spy))
</script>

<template>
  <div>
    <HeroSlider @banner-click="onBanner" />
    <CategoryNav :active-id="activeId" @select="scrollToCategory" />
    <CategoryDrawer :active-id="activeId" @select="scrollToCategory" />

    <div id="menu-items-container" class="menu">
      <div class="wrap">
        <SearchBar v-model="query" />

        <template v-if="searching">
          <section class="results">
            <h2>{{ results.length }} result{{ results.length === 1 ? '' : 's' }} for “{{ query.trim() }}”</h2>
            <div v-if="results.length" class="grid">
              <ItemCard v-for="(it, i) in results" :key="it.id" :item="it" :delay="i * 40" />
            </div>
            <p v-else class="none">We couldn’t find anything matching your search.</p>
          </section>
        </template>

        <template v-else>
          <PopularSection />
          <CategorySection v-for="c in categories" :key="c.id" :category="c" @banner-click="scrollToCategory($event.id)" />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.menu { position: relative; width: 100%; }
.wrap { max-width: 1280px; margin: 0 auto; padding: 8px 6px; }
.results { padding: 8px; }
.results h2 { font-size: 1.1rem; font-weight: 700; margin-bottom: 16px; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.none { text-align: center; color: #6b7280; padding: 40px 0; }
@media (min-width: 640px) { .wrap { padding: 24px 16px; } .grid { gap: 12px; } }
@media (min-width: 768px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1280px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
