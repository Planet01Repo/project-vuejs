<script setup>
import { ref, computed, watch } from 'vue'
import { X, MapPin, Search, Check } from 'lucide-vue-next'
import { branches } from '@/data/site'
import { ui, uiActions } from '@/store/ui'

const mode = ref(ui.orderType)
const picked = ref(ui.branch.id)
const q = ref('')
watch(() => ui.locationOpen, (o) => { if (o) { mode.value = ui.orderType; picked.value = ui.branch.id; q.value = '' } })

const list = computed(() => branches.filter((b) => (b.name + b.address).toLowerCase().includes(q.value.trim().toLowerCase())))
function confirm() {
  ui.branch = branches.find((b) => b.id === picked.value) || ui.branch
  ui.orderType = mode.value
  uiActions.persist()
  ui.locationOpen = false
  uiActions.notify(`${mode.value === 'delivery' ? 'Delivering' : 'Pickup'} from ${ui.branch.name}`)
}
</script>

<template>
  <Transition name="fade">
    <div v-if="ui.locationOpen" class="overlay center" @click.self="ui.locationOpen = false">
      <div class="modal" role="dialog" aria-modal="true" aria-label="Select location">
        <header class="head"><h2>Select Your Location</h2><button aria-label="Close" @click="ui.locationOpen = false"><X :size="20" /></button></header>
        <div class="switcher">
          <button :class="{ on: mode === 'delivery' }" @click="mode = 'delivery'">Delivery</button>
          <button :class="{ on: mode === 'pickup' }" @click="mode = 'pickup'">Pickup</button>
        </div>
        <div class="body">
          <label class="search"><Search :size="16" /><input v-model="q" type="text" :placeholder="mode === 'delivery' ? 'Search your area' : 'Search a branch'" /></label>
          <ul class="list">
            <li v-for="b in list" :key="b.id">
              <button class="card" :class="{ sel: picked === b.id }" @click="picked = b.id">
                <MapPin :size="18" class="pin" />
                <span class="t"><strong>{{ b.name }}</strong><small>{{ b.address }}</small></span>
                <Check v-if="picked === b.id" :size="18" class="ck" />
              </button>
            </li>
            <li v-if="!list.length" class="none">No locations match “{{ q }}”.</li>
          </ul>
        </div>
        <footer class="foot"><button class="submit" :disabled="!list.length" @click="confirm">Confirm Location</button></footer>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.center { align-items: center; justify-content: center; padding: 16px; }
.modal { width: 100%; max-width: 460px; max-height: 90vh; display: flex; flex-direction: column; background: var(--location-modal-bg); color: var(--location-modal-text); border-radius: 20px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,.4); }
.head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: var(--location-modal-header-bg); color: #fff; }
.head h2 { font-size: 18px; font-weight: 700; }
.switcher { display: flex; gap: 6px; margin: 16px 20px 0; padding: 4px; background: var(--location-modal-switcher-bg); border-radius: 999px; }
.switcher button { flex: 1; padding: 8px; border-radius: 999px; font-size: 14px; font-weight: 600; color: var(--location-modal-switcher-text); transition: all .2s; }
.switcher button.on { background: var(--location-modal-switcher-active-bg); color: var(--location-modal-switcher-active-text); }
.body { padding: 16px 20px; overflow-y: auto; }
.search { display: flex; align-items: center; gap: 8px; border: 1px solid var(--location-modal-border); border-radius: 12px; padding: 10px 12px; color: #6b7280; }
.search input { flex: 1; border: 0; background: transparent; font-size: 14px; color: var(--location-modal-text); }
.list { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.card { width: 100%; display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px; border-radius: 12px; background: var(--location-modal-card-bg); color: var(--location-modal-card-text); border: 1px solid var(--location-modal-card-border); transition: all .15s; }
.card:hover { border-color: var(--location-modal-header-bg); }
.card.sel { border-color: var(--location-modal-header-bg); box-shadow: 0 0 0 1px var(--location-modal-header-bg); }
.pin, .ck { color: var(--location-modal-header-bg); flex: none; }
.t { display: flex; flex-direction: column; flex: 1; min-width: 0; font-size: 14px; }
.t small { color: #6b7280; font-size: 12px; margin-top: 2px; }
.none { text-align: center; color: #6b7280; font-size: 14px; padding: 12px 0; }
.foot { padding: 12px 20px 20px; }
.submit { width: 100%; padding: 12px; border-radius: 999px; background: var(--location-modal-submit-btn-bg); color: var(--location-modal-submit-btn-text); font-weight: 700; transition: opacity .15s; }
.submit:hover { opacity: .9; } .submit:disabled { opacity: .5; cursor: not-allowed; }
</style>
