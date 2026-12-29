<script setup>
import { computed } from 'vue'
import { site } from '@/data/site'
import { ui } from '@/store/ui'

/**
 * Floating "Chat on WhatsApp" button.
 * Number: VITE_WHATSAPP_NUMBER (.env) -> site.whatsapp (src/data/site.js) -> site.phone (fallback).
 * Use international format without "+" (e.g. 923001234567). A leading 0 is treated as Pakistan (92).
 */
const raw = import.meta.env.VITE_WHATSAPP_NUMBER || site.whatsapp || site.phone
if (!import.meta.env.VITE_WHATSAPP_NUMBER && !site.whatsapp && import.meta.env.DEV) {
  console.warn('[WhatsApp] No WhatsApp number configured – falling back to the store phone number. Set site.whatsapp in src/data/site.js.')
}

const number = computed(() => {
  let d = String(raw).replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '92' + d.slice(1)
  return d
})

// Pre-filled message; mentions the item when the product popup is open.
const href = computed(() => {
  const msg = ui.itemModal
    ? `Hi ${site.name}, I'm interested in ${ui.itemModal.name} for delivery in Naya Nazimabad. ${window.location.href}`
    : `Hi ${site.name}, I'd like to order pizza in Naya Nazimabad, Karachi.`
  return `https://wa.me/${number.value}?text=${encodeURIComponent(msg)}`
})
</script>

<template>
  <a class="wa" :href="href" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
    <span class="ring" aria-hidden="true"></span>
    <svg viewBox="0 0 24 24" class="logo" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  </a>
</template>

<style scoped>
.wa {
  position: fixed; z-index: 50;
  right: 16px;
  bottom: var(--whatsapp-logo-position-mobile, 17%);   /* theme tokens from the reference site */
  width: 56px; height: 56px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: #25d366; color: #fff;
  box-shadow: 0 8px 20px rgba(0, 0, 0, .28);
  transition: transform .2s ease, box-shadow .2s ease;
}
.wa:hover { transform: scale(1.08); box-shadow: 0 12px 26px rgba(0, 0, 0, .35); }
.wa:active { transform: scale(.95); }
.logo { width: 60%; height: 60%; position: relative; }
.ring { position: absolute; inset: 0; border-radius: 50%; background: #25d366; opacity: .5; animation: wa-ping 2.4s cubic-bezier(0, 0, .2, 1) infinite; }
@keyframes wa-ping { 75%, 100% { transform: scale(1.5); opacity: 0; } }
@media (min-width: 768px) {
  .wa { right: 24px; bottom: var(--whatsapp-logo-position, 12%); width: 70px; height: 70px; }
}
@media (prefers-reduced-motion: reduce) { .ring { animation: none; opacity: 0; } }
</style>