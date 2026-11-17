<script setup>
import { ref } from 'vue'
const props = defineProps({ store: { type: String, required: true }, height: { type: Number, default: 40 } })
// Drop the original badge files into /public/images to use them; otherwise an SVG badge is drawn.
const failed = ref(false)
const file = props.store === 'google' ? '/images/google-play.webp' : '/images/app-store.webp'
const label = props.store === 'google' ? 'Get it on Google Play' : 'Download on the App Store'
</script>

<template>
  <img v-if="!failed" :src="file" :alt="label" :style="{ height: height + 'px', width: 'auto' }" @error="failed = true" />
  <svg v-else :height="height" viewBox="0 0 135 40" role="img" :aria-label="label" style="width:auto">
    <rect x=".5" y=".5" width="134" height="39" rx="6" fill="#000" stroke="#a6a6a6" />
    <text x="40" y="15" fill="#fff" font-family="Poppins,sans-serif" font-size="7">{{ store === 'google' ? 'GET IT ON' : 'Download on the' }}</text>
    <text x="40" y="29" fill="#fff" font-family="Poppins,sans-serif" font-weight="600" font-size="14">{{ store === 'google' ? 'Google Play' : 'App Store' }}</text>
    <path v-if="store === 'google'" d="M10 8l14 12-14 12z" fill="#34a853" />
    <path v-else d="M24 12c-2 0-3 1-4 1s-2-1-3.500-1c-2.500 0-4.500 2-4.500 5.500 0 4 3 9.500 5 9.500 1 0 1.500-.5 3-.5s2 .5 3 .5c2 0 4-4 4-5-2-1-2.500-4-.5-5.500-1-1.500-2.500-1.500-2.500-4.500z" fill="#fff" />
  </svg>
</template>
