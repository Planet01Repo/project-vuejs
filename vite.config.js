import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { orderApiPlugin } from './server/orderApiPlugin.js'

export default defineConfig({
  plugins: [vue(), orderApiPlugin()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }
})
