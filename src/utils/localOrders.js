const LIST_KEY = 'montaro_orders'
const LAST_KEY = 'montaro_last_order'

function readList() {
  try {
    return JSON.parse(localStorage.getItem(LIST_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveLocalOrder(order) {
  const full = {
    ...order,
    status: order.status || 'pending',
    statusLabel: order.statusLabel || 'Order received',
    history: order.history || [
      { status: 'pending', at: order.placedAt || new Date().toISOString(), note: 'Order received' }
    ]
  }
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(full))
    const list = readList().filter((o) => o.id !== full.id)
    list.unshift(full)
    localStorage.setItem(LIST_KEY, JSON.stringify(list.slice(0, 50)))
  } catch {}
  return full
}

export function getLocalOrder(id) {
  try {
    const last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null')
    if (last?.id === id) return last
  } catch {}
  return readList().find((o) => o.id === id) || null
}