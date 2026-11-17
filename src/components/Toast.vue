<script setup>
import { ui } from '@/store/ui'
</script>
<template>
  <Transition name="fade"><div v-if="ui.toast" class="toast" role="status">{{ ui.toast }}</div></Transition>
</template>
<style scoped>
.toast { position: fixed; left: 50%; bottom: 84px; transform: translateX(-50%); z-index: 200; background: #111827; color: #fff; padding: 10px 18px; border-radius: 999px; font-size: 14px; font-weight: 500; box-shadow: 0 10px 25px rgba(0,0,0,.3); max-width: calc(100% - 32px); text-align: center; }
</style>
