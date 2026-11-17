import { reactive } from 'vue'
import { branches } from '@/data/site'

const saved = (() => { try { return JSON.parse(localStorage.getItem('pgp_ui_v1')) || {} } catch { return {} } })()

export const ui = reactive({
  cartOpen: false,
  locationOpen: false,
  signInOpen: false,
  pageMenuOpen: false,
  categoryMenuOpen: false,
  itemModal: null,
  toast: '',
  branch: branches.find((b) => b.id === saved.branchId) || branches[0],
  orderType: saved.orderType || 'delivery',
  user: saved.user || null
})

const persist = () => {
  try { localStorage.setItem('pgp_ui_v1', JSON.stringify({ branchId: ui.branch.id, orderType: ui.orderType, user: ui.user })) } catch {}
}

let toastTimer
export const uiActions = {
  persist,
  closeAll() { ui.cartOpen = ui.locationOpen = ui.signInOpen = ui.pageMenuOpen = ui.categoryMenuOpen = false; ui.itemModal = null },
  notify(msg) { ui.toast = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => (ui.toast = ''), 2200) }
}
