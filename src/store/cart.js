import { reactive, computed, watch } from 'vue'

const KEY = 'montaro_cart_v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

const state = reactive({ lines: load() })
watch(() => state.lines, (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch {} }, { deep: true })

export const cart = {
  state,
  count: computed(() => state.lines.reduce((n, l) => n + l.qty, 0)),
  subtotal: computed(() => state.lines.reduce((n, l) => n + l.qty * l.price, 0)),
  add(item, qty = 1, note = '') {
    const line = state.lines.find((l) => l.id === item.id && l.note === note)
    if (line) line.qty += qty
    else state.lines.push({
      id: item.id,
      name: item.name,
      image: item.image,
      price: item.price,
      description: item.description || '',
      productCode: item.productCode || item.ProductCode || item.code || item.id || '',
      taxAmt: item.taxAmt || item.OrdLineTaxAmt || 0,
      qty,
      note
    })
  },
  setQty(line, qty) { line.qty = Math.max(0, qty); if (!line.qty) cart.remove(line) },
  remove(line) { state.lines.splice(state.lines.indexOf(line), 1) },
  clear() { state.lines.splice(0) }
}
