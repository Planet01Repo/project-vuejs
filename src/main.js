import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { loadSiteConfig } from '@/data/site'
import './assets/styles/theme.css'
import './assets/styles/base.css'

async function bootstrap() {
  try {
    await loadSiteConfig()
  } catch (e) {
    console.error('[Montaro] Startup failed', e)
  }
  createApp(App).use(router).mount('#app')
}

bootstrap()