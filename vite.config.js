import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { adminApiPlugin } from './server/adminApiPlugin.js'

export default defineConfig({
  plugins: [vue(), adminApiPlugin()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }
})
