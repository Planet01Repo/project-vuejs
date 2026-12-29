import { reactive } from 'vue'
import { siteConfig } from '@/store/siteConfig'

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem('montaro_ui_v1')) || {}
  } catch {
    return {}
  }
})()

const fallbackBranch = {
  id: 'nayanazimabad',
  name: 'Naya Nazimabad',
  address: 'Delivery & pickup · Naya Nazimabad, Karachi only',
  phone: '0332-3965296'
}

function resolveBranch() {
  const list = siteConfig.branches
  return list.find((b) => b.id === saved.branchId) || list[0] || { ...fallbackBranch }
}

export const ui = reactive({
  cartOpen: false,
  locationOpen: false,
  signInOpen: false,
  pageMenuOpen: false,
  categoryMenuOpen: false,
  itemModal: null,
  toast: '',
  branch: resolveBranch(),
  orderType: saved.orderType || 'delivery',
  user: saved.user || null
})

export function refreshUiBranch() {
  const next = resolveBranch()
  ui.branch = next
}

const persist = () => {
  try {
    localStorage.setItem(
      'montaro_ui_v1',
      JSON.stringify({ branchId: ui.branch?.id, orderType: ui.orderType, user: ui.user })
    )
  } catch {}
}

let toastTimer
export const uiActions = {
  persist,
  closeAll() {
    ui.cartOpen = ui.locationOpen = ui.signInOpen = ui.pageMenuOpen = ui.categoryMenuOpen = false
    ui.itemModal = null
  },
  notify(msg) {
    ui.toast = msg
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (ui.toast = ''), 2200)
  }
}