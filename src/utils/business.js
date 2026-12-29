import { siteConfig } from '@/store/siteConfig'

const TZ = 'Asia/Karachi'

function cfg() {
  return siteConfig.business || {}
}

export function getTimezone() {
  return cfg().timezone || TZ
}

export function normalizePkPhone(input) {
  let d = String(input || '').replace(/[\s\-()]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '92' + d.slice(1)
  return d
}

export function isValidPkMobile(input) {
  const d = normalizePkPhone(input)
  return /^92(3\d{9})$/.test(d)
}

export function formatPkPhoneDisplay(input) {
  const d = normalizePkPhone(input)
  if (!/^92(3\d{9})$/.test(d)) return String(input || '').trim()
  const local = '0' + d.slice(2)
  return `${local.slice(0, 4)} ${local.slice(4)}`
}

function karachiParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: getTimezone(),
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(date)
  const get = (type) => parts.find((p) => p.type === type)?.value
  return {
    hour: Number(get('hour')),
    minute: Number(get('minute'))
  }
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number)
  return h * 60 + (m || 0)
}

function fromMinutes(total) {
  const h = Math.floor(total / 60)
  const min = total % 60
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

export function formatSlotTime12(hhmm) {
  const [h24, min] = String(hhmm).split(':').map(Number)
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(min).padStart(2, '0')} ${period}`
}

export function isOpenNow(date = new Date()) {
  const { hour, minute } = karachiParts(date)
  const now = hour * 60 + minute
  const open = toMinutes(cfg().opensAt || '18:00')
  const close = toMinutes(cfg().closesAt || '23:00')
  return now >= open && now < close
}

export function openStatusLabel(date = new Date()) {
  if (isOpenNow(date)) return 'Open now'
  return 'Closed now'
}

export function openingHoursText() {
  return cfg().hoursLabel || 'Open daily 6 PM–11 PM'
}

function rawSlots() {
  const open = toMinutes(cfg().opensAt || '18:00')
  const close = toMinutes(cfg().closesAt || '23:00')
  const slotMinutes = Number(cfg().slotMinutes || 30)
  const slots = []
  for (let m = open; m < close; m += slotMinutes) {
    slots.push(fromMinutes(m))
  }
  return slots
}

export function deliverySlotOptions(date = new Date()) {
  const { hour, minute } = karachiParts(date)
  const nowMin = hour * 60 + minute
  const open = toMinutes(cfg().opensAt || '18:00')
  const close = toMinutes(cfg().closesAt || '23:00')
  const openNow = isOpenNow(date)
  const afterClose = nowMin >= close
  const dayWord = afterClose ? 'Tomorrow' : 'Today'
  const options = []

  if (openNow) {
    options.push({ value: 'asap', label: 'As soon as possible' })
    for (const slot of rawSlots()) {
      if (toMinutes(slot) > nowMin) {
        options.push({
          value: `today:${slot}`,
          label: `Today ${formatSlotTime12(slot)}`
        })
      }
    }
    return options
  }

  for (const slot of rawSlots()) {
    if (!afterClose && toMinutes(slot) <= nowMin) continue
    options.push({
      value: `${dayWord.toLowerCase()}:${slot}`,
      label: `${dayWord} ${formatSlotTime12(slot)}`
    })
  }
  return options
}

export function resolveDeliverySlotLabel(value, date = new Date()) {
  const opts = deliverySlotOptions(date)
  return opts.find((o) => o.value === value)?.label || value || ''
}

export function uniqueMenuItems() {
  const seen = new Set()
  const list = []
  for (const item of [
    ...siteConfig.popularItems,
    ...siteConfig.categories.flatMap((c) => (c.comingSoon ? [] : c.items || []))
  ]) {
    if (!item) continue
    const key = item.productCode || item.name
    if (seen.has(key)) continue
    seen.add(key)
    list.push(item)
  }
  return list
}