<script setup>
import { RouterLink } from 'vue-router'
import { site, footerLinks } from '@/data/site'
import { img, onImgError } from '@/utils/assets'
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
            <p class="tagline">{{ site.tagline }}</p>
            <p class="tagline accent">{{ site.motto }}</p>
            <div class="info">
              <div class="row"><span class="k">Phone / WhatsApp:</span><a :href="'tel:' + site.phoneTel">{{ site.phone }}</a></div>
              <div class="row top"><span class="k nowrap">Delivery area:</span><span class="addr">{{ site.deliveryArea }}</span></div>
              <div class="row"><span class="k">Delivery time:</span><span>{{ site.deliveryTime }}</span></div>
            </div>
          </div>

          <div class="col right">
            <div class="links">
              <RouterLink v-for="l in footerLinks" :key="l.slug" :to="`/pages/${l.slug}`"><span>{{ l.title }}</span></RouterLink>
              <RouterLink to="/track"><span>Track your order</span></RouterLink>
              <RouterLink to="/admin" class="staff"><span>Staff admin</span></RouterLink>
            </div>
            <p class="seo-note">Montaro pizza delivery in Naya Nazimabad, Karachi — order chicken tikka pizza online.</p>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer { width: 100%; border-top: 1px solid rgba(27,67,50,.12); background: var(--footer-background, #fdf6ec); }
.container { position: relative; padding: 16px 16px 24px; margin: 0 auto; color: var(--footer-text-color, #2e2e2e); width: 100%; }
.inner { max-width: 1280px; margin: 0 auto; padding: 0 8px; }
.grid { display: grid; grid-template-columns: 1fr; gap: 24px; margin-bottom: 32px; }
.logo { width: 100px; height: 100px; transition: transform .3s; background: rgba(0,0,0,.04); border-radius: 12px; }
.logo:hover { transform: scale(1.05); }
.logo a, .logo img { display: block; width: 100%; height: 100%; object-fit: contain; }
.name { font-weight: 700; font-size: 18px; margin-bottom: 6px; color: #1b4332; }
.tagline { font-size: 13px; color: #374151; }
.tagline.accent { color: #f08a24; font-weight: 600; margin-bottom: 12px; }
.info { font-size: 12px; font-weight: 500; }
.info > * + * { margin-top: 8px; }
.row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.row.top { align-items: flex-start; }
.k { font-weight: 700; color: #1b4332; }
.nowrap { white-space: nowrap; }
.row a:hover { opacity: .8; }
.addr { line-height: 1.625; }
.right { text-align: left; }
.links { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 12px; margin-bottom: 16px; }
.links a { text-decoration: underline; text-decoration-color: #9ca3af; text-underline-offset: 2px; }
.seo-note { font-size: 12px; line-height: 1.6; color: #4b5563; max-width: 28rem; }
@media (min-width: 640px) {
  .logo { width: 120px; height: 120px; }
  .name { font-size: 20px; }
  .info, .links { font-size: 14px; }
}
@media (min-width: 768px) {
  .container { padding-top: 48px; }
  .inner { padding: 0 24px; }
  .grid { grid-template-columns: 180px 1.4fr 1fr; gap: 48px; }
}
</style>