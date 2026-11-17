<script setup>
import { RouterLink } from 'vue-router'
import { Facebook, Instagram } from 'lucide-vue-next'
import { ref } from 'vue'
import StoreBadge from './StoreBadge.vue'
import { site, footerLinks } from '@/data/site'
import { img, onImgError } from '@/utils/assets'

const poweredFailed = ref(false)
const poweredSrc = '/images/indolj-new-red.webp' // optional drop-in asset; text fallback below
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="inner">
        <div class="grid">
          <div class="col logo-col">
            <div class="logo">
              <RouterLink to="/"><img :src="img(site.logo)" :alt="site.name" @error="onImgError" /></RouterLink>
            </div>
          </div>

          <div class="col">
            <h2 class="name">{{ site.name }}</h2>
            <div class="info">
              <div class="row"><span class="k">Phone:</span><a :href="'tel:' + site.phone">{{ site.phone }}</a></div>
              <div class="row"><span class="k">Email:</span><a :href="'mailto:' + site.email">{{ site.email }}</a></div>
              <div class="row top"><span class="k nowrap">Address:</span><a class="addr" :href="site.mapsUrl" target="_blank" rel="noopener">{{ site.address }}</a></div>
            </div>
            <div class="badges">
              <a :href="site.playStore" target="_blank" rel="noopener"><StoreBadge store="google" /></a>
              <a :href="site.appStore" target="_blank" rel="noopener"><StoreBadge store="apple" /></a>
            </div>
          </div>

          <div class="col right">
            <div>
              <h2 class="follow">Follow Us:</h2>
              <div class="social">
                <a :href="site.facebook" target="_blank" rel="noopener" aria-label="Facebook Url" class="fb"><Facebook class="soc-ico" /></a>
                <a :href="site.instagram" target="_blank" rel="noopener" aria-label="Instagram Url" class="ig"><Instagram class="soc-ico" /></a>
              </div>
            </div>
            <div class="links">
              <RouterLink v-for="l in footerLinks" :key="l.slug" :to="`/pages/${l.slug}`"><span>{{ l.title }}</span></RouterLink>
            </div>
          </div>
        </div>

        <!-- <div class="legal">
          <div class="copy">
            <span>© 2026 Powered by</span>
            <a :href="site.poweredBy" target="_blank" rel="noopener">
              <img v-if="!poweredFailed" :src="poweredSrc" alt="Powered by Indolj" @error="poweredFailed = true" />
              <span v-else class="brand">Indolj</span>
            </a>
          </div>
        </div> -->
        
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer { width: 100%; border-top: 1px solid #e5e7eb; background: var(--footer-background, #fff); }
.container { position: relative; padding: 16px 16px 24px; margin: 0 auto; color: var(--footer-text-color, #2e2e2e); width: 100%; }
.inner { max-width: 1280px; margin: 0 auto; padding: 0 8px; }
.grid { display: grid; grid-template-columns: 1fr; gap: 8px; margin-bottom: 48px; }
.col > * + * { margin-top: 0; }
.logo-col { }
.logo { width: 80px; height: 80px; transition: transform .3s; }
.logo:hover { transform: scale(1.05); }
.logo a, .logo img { display: block; width: 100%; height: 100%; object-fit: contain; }
.name { font-weight: 700; font-size: 18px; margin-bottom: 12px; }
.info { font-size: 12px; font-weight: 500; }
.info > * + * { margin-top: 8px; }
.row { display: flex; align-items: center; gap: 8px; }
.row.top { align-items: flex-start; }
.k { font-weight: 700; }
.nowrap { white-space: nowrap; }
.row a:hover { opacity: .8; }
.addr { line-height: 1.625; }
.badges { display: flex; flex-wrap: wrap; gap: 12px; padding-top: 16px; }
.badges a { transition: transform .3s; }
.badges a:hover { transform: translateY(-4px); }
.right { text-align: left; }
.right > * + * { margin-top: 32px; }
.follow { font-weight: 700; font-size: 16px; margin-bottom: 16px; }
.social { display: flex; flex-wrap: wrap; gap: 16px; }
.social a { transition: transform .15s; }
.social a:hover { transform: scale(1.1); }
.soc-ico { width: 24px; height: 24px; }
.fb { color: #1877f2; } .ig { color: #e4405f; }
.links { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 12px; }
.links a { text-decoration: underline; text-decoration-color: #9ca3af; text-underline-offset: 2px; transition: opacity .15s; }
.links a:hover { opacity: .8; }
.legal { text-align: center; border-top: 1px solid #d1d5db; padding-top: 32px; margin-top: 32px; }
.copy { font-size: 12px; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px; }
.copy a { display: flex; align-items: center; gap: 4px; font-weight: 600; }
.copy a:hover { text-decoration: underline; }
.copy img { height: 20px; width: auto; }
.brand { color: #cc3e27; font-weight: 800; }
@media (min-width: 640px) {
  .logo { width: 112px; height: 112px; }
  .name { font-size: 20px; } .info, .links, .copy { font-size: 14px; }
  .follow { font-size: 18px; }
  .soc-ico { width: 30px; height: 30px; }
  .copy img { height: 30px; }
}
@media (min-width: 768px) {
  .container { padding-top: 48px; }
  .inner { padding: 0 24px; }
  .grid { grid-template-columns: 230px 1.5fr 1fr; gap: 48px; }
  .logo { width: 160px; height: 160px; }
}
@media (min-width: 1024px) { .logo { width: 176px; height: 176px; } }
@media (min-width: 640px) { .container { max-width: 640px; } }
@media (min-width: 768px) { .container { max-width: 768px; } }
@media (min-width: 1024px) { .container { max-width: 1024px; } }
@media (min-width: 1280px) { .container { max-width: 1280px; } }
@media (min-width: 1536px) { .container { max-width: 1536px; } }
</style>
