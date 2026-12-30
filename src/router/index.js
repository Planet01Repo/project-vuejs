import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import { siteConfig } from '@/data/site'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
      meta: { title: 'Montaro Pizza Naya Nazimabad Karachi | Order Online' }
    },
    {
      path: '/product/:slug',
      name: 'product',
      component: Home,
      meta: { title: 'Menu | Montaro Pizza Naya Nazimabad' }
    },
    {
      path: '/pages/:slug',
      name: 'page',
      component: () => import('@/views/CmsPage.vue'),
      props: true,
      meta: { title: 'Montaro' }
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/Checkout.vue'),
      meta: { title: 'Checkout | Montaro Pizza Naya Nazimabad', robots: 'noindex' }
    },
    {
      path: '/receipt',
      name: 'receipt',
      component: () => import('@/views/Receipt.vue'),
      meta: { title: 'Order Confirmed | Montaro', robots: 'noindex' }
    },
    {
      path: '/track',
      name: 'track-order',
      component: () => import('@/views/TrackOrder.vue'),
      meta: { title: 'Track Your Order | Montaro', robots: 'noindex' }
    },
    {
      path: '/order/:id',
      name: 'order-status',
      component: () => import('@/views/OrderStatus.vue'),
      props: true,
      meta: { title: 'Order Status | Montaro', robots: 'noindex' }
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/Admin.vue'),
      meta: { title: 'Admin | Montaro', robots: 'noindex' }
    },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFound.vue'), meta: { title: 'Page Not Found | Montaro' } }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    const menu = ['home', 'product']
    if (menu.includes(to.name) && menu.includes(from.name)) return false
    return { top: 0 }
  }
})

router.afterEach((to) => {
  let robots = document.querySelector('meta[name="robots"]')
  if (!robots) {
    robots = document.createElement('meta')
    robots.name = 'robots'
    document.head.appendChild(robots)
  }
  robots.content = to.meta.robots === 'noindex' ? 'noindex, nofollow' : 'index, follow'
  const seoTitle = siteConfig.seo?.title
  if (to.name === 'home' && seoTitle) document.title = seoTitle
  else if (to.meta.title) document.title = to.meta.title
})

export default router