<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import HeroSlider from '@/components/HeroSlider.vue'
import CategoryNav from '@/components/CategoryNav.vue'
import CategoryDrawer from '@/components/CategoryDrawer.vue'
import SearchBar from '@/components/SearchBar.vue'
import CategorySection from '@/components/CategorySection.vue'
import ItemCard from '@/components/ItemCard.vue'
import { categories, allItems, site, faqs, siteConfig } from '@/data/site'
import { uniqueMenuItems, isOpenNow, openStatusLabel, openingHoursText } from '@/utils/business'

const query = ref('')
const activeId = ref('menu')
const menuItems = computed(() => uniqueMenuItems())
const menuCount = computed(() => menuItems.value.length)
const showBrowseTools = computed(() => menuCount.value >= 6)
const visibleCategories = computed(() =>
  categories.filter((c) => !c.comingSoon && (c.items?.length || 0) > 0)
)

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return allItems().filter((i) => (i.name + ' ' + (i.description || '')).toLowerCase().includes(q))
})
const searching = computed(() => query.value.trim().length > 0)

function scrollToCategory(id) {
  const targetId = id === 'menu' ? 'menu' : `cat-${id}`
  const el = document.getElementById(targetId)
  if (!el) return
  query.value = ''
  requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  if (id !== 'menu') activeId.value = id
}

function onBanner(target) {
  if (target === 'popular' || target === 'first') scrollToCategory('menu')
  else scrollToCategory(target)
}

let ticking = false
function spy() {
  if (ticking || !showBrowseTools.value) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    let current = visibleCategories.value[0]?.id ?? activeId.value
    for (const c of visibleCategories.value) {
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
  <div class="home-root">
    <section class="hero-copy wrap" aria-label="Montaro pizza Naya Nazimabad">
      <p class="status-pill" :class="{ open: isOpenNow() }">{{ openStatusLabel() }} · {{ openingHoursText() }}</p>
      <h1 class="montaro-script">{{ siteConfig.seo.homeH1 || 'Montaro Pizza in Naya Nazimabad, Karachi' }}</h1>
      <p class="sub">{{ siteConfig.seo.homeSubtext }}</p>
    </section>

    <HeroSlider class="hero-desktop" @banner-click="onBanner" />

    <CategoryNav v-if="showBrowseTools" :active-id="activeId" @select="scrollToCategory" />
    <CategoryDrawer v-if="showBrowseTools" :active-id="activeId" @select="scrollToCategory" />

    <div id="menu-items-container" class="menu">
      <div class="wrap">
        <SearchBar v-if="showBrowseTools" v-model="query" />

        <template v-if="searching">
          <section class="results">
            <h2>{{ results.length }} result{{ results.length === 1 ? '' : 's' }} for “{{ query.trim() }}”</h2>
            <div v-if="results.length" class="grid menu-grid">
              <ItemCard v-for="(it, i) in results" :key="it.id" :item="it" :delay="i * 40" />
            </div>
            <p v-else class="none">We couldn’t find anything matching your search.</p>
          </section>
        </template>

        <template v-else>
          <section id="menu" class="menu-section">
            <header class="menu-head">
              <h2>Order pizza</h2>
              <p>Tap Add to cart — checkout when you are ready.</p>
            </header>
            <div class="grid menu-grid">
              <ItemCard
                v-for="(it, i) in menuItems"
                :key="it.id"
                :item="it"
                :delay="i * 40"
                :priority="i === 0"
              />
            </div>
          </section>

          <section class="hero-mobile">
            <HeroSlider @banner-click="onBanner" />
          </section>

          <CategorySection
            v-for="c in visibleCategories"
            :key="c.id"
            class="desktop-cats"
            :category="c"
            @banner-click="scrollToCategory($event.id)"
          />

          <section id="faq" class="faq">
            <h2>Pizza delivery — Naya Nazimabad FAQs</h2>
            <dl>
              <template v-for="(f, i) in faqs" :key="i">
                <dt>{{ f.q }}</dt>
                <dd>{{ f.a }}</dd>
              </template>
            </dl>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-root {
  overflow-x: hidden;
}
.hero-copy {
  padding: 12px 12px 4px;
  text-align: center;
  max-width: 900px;
  margin: 0 auto;
}
.status-pill {
  display: inline-block;
  margin-bottom: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: #fee2e2;
  color: #b91c1c;
}
.status-pill.open {
  background: #dcfce7;
  color: #166534;
}
.montaro-script {
  font-size: clamp(1.25rem, 4vw, 1.85rem);
  font-weight: 800;
  color: #1b4332;
  line-height: 1.25;
  margin-bottom: 8px;
}
.sub {
  font-size: 14px;
  line-height: 1.55;
  color: #374151;
}
@media (max-width: 480px) {
  .menu-grid :deep(.photo) {
    aspect-ratio: 16 / 9;
    max-height: 128px;
  }
  .menu-grid :deep(.desc) {
    display: none;
  }
  .menu-grid :deep(.title) {
    min-height: auto;
    font-size: 14px;
  }
  .menu-grid :deep(.body) {
    padding: 6px 8px 8px;
  }
  .menu-grid :deep(.atc) {
    margin-top: 6px;
    padding: 10px 0;
  }
}
.menu {
  position: relative;
  width: 100%;
}
.wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 8px 12px;
}
.menu-head {
  margin: 8px 4px 12px;
}
.menu-head h2 {
  font-size: 1.15rem;
  font-weight: 800;
  color: #1b4332;
}
.menu-head p {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}
.menu-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}
.hero-desktop {
  display: none;
}
.hero-mobile {
  margin: 20px 0 8px;
}
.desktop-cats {
  display: none;
}
.results {
  padding: 8px;
}
.results h2 {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 16px;
  color: #1b4332;
}
.none {
  text-align: center;
  color: #6b7280;
  padding: 40px 0;
}
.faq {
  margin: 32px 4px 48px;
  padding: 24px 20px;
  background: #fff;
  border-radius: 20px;
  border: 1px solid rgba(27, 67, 50, 0.12);
}
.faq h2 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1b4332;
  margin-bottom: 16px;
}
.faq dl {
  display: grid;
  gap: 16px;
}
.faq dt {
  font-weight: 700;
  color: #1b4332;
  font-size: 15px;
}
.faq dd {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: #4b5563;
}
@media (min-width: 640px) {
  .wrap {
    padding: 24px 16px;
  }
  .menu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
@media (min-width: 768px) {
  .hero-desktop {
    display: block;
  }
  .menu-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .hero-mobile {
    display: none;
  }
  .desktop-cats {
    display: block;
  }
}
@media (min-width: 1280px) {
  .menu-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>