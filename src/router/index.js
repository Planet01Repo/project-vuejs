import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/product/:slug', name: 'product', component: Home },
    { path: '/pages/:slug', name: 'page', component: () => import('@/views/CmsPage.vue'), props: true },
    { path: '/checkout', name: 'checkout', component: () => import('@/views/Checkout.vue') },
    { path: '/receipt', name: 'receipt', component: () => import('@/views/Receipt.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFound.vue') }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    const menu = ['home', 'product']
    if (menu.includes(to.name) && menu.includes(from.name)) return false
    return { top: 0 }
  }
})
