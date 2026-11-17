<script setup>
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import { ui, uiActions } from '@/store/ui'

const name = ref('')
const phone = ref('')
const error = ref('')

function submit() {
  if (!/^[0-9+\-\s]{10,15}$/.test(phone.value.trim())) { error.value = 'Please enter a valid phone number.'; return }
  ui.user = { name: name.value.trim(), phone: phone.value.trim() }
  uiActions.persist()
  ui.signInOpen = false
  error.value = ''
  uiActions.notify(`Welcome${ui.user.name ? ', ' + ui.user.name : ''}!`)
}
</script>

<template>
  <Transition name="fade">
    <div v-if="ui.signInOpen" class="overlay center" @click.self="ui.signInOpen = false">
      <form class="modal" role="dialog" aria-modal="true" aria-label="Sign in" @submit.prevent="submit">
        <header class="head"><h2>Sign In</h2><button type="button" aria-label="Close" @click="ui.signInOpen = false"><X :size="20" /></button></header>
        <div class="body">
          <label>Name<input v-model="name" type="text" autocomplete="name" placeholder="Your name" /></label>
          <label>Phone Number<input v-model="phone" type="tel" autocomplete="tel" placeholder="03XX XXXXXXX" required /></label>
          <p v-if="error" class="err">{{ error }}</p>
          <button class="submit" type="submit">Continue</button>
        </div>
      </form>
    </div>
  </Transition>
</template>

<style scoped>
.center { align-items: center; justify-content: center; padding: 16px; }
.modal { width: 100%; max-width: 400px; background: #fff; border-radius: 20px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,.4); }
.head { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: var(--location-modal-header-bg); color: #fff; }
.head h2 { font-size: 18px; font-weight: 700; }
.body { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 600; color: var(--checkout-subheading-text); }
input { padding: 11px 14px; border-radius: 12px; border: 1px solid var(--checkout-input-border); background: var(--checkout-input-bg); color: var(--checkout-input-text); font-weight: 400; }
input::placeholder { color: var(--checkout-input-placeholder); }
input:focus { border-color: var(--background-color); }
.err { color: #b91c1c; font-size: 13px; }
.submit { padding: 12px; border-radius: 999px; background: var(--navbar-profile-button-bg); color: #fff; font-weight: 700; }
.submit:hover { opacity: .9; }
</style>
