import { site } from '@/data/site'
import { formatPrice } from '@/utils/assets'

export function normalizeWhatsAppNumber(raw) {
  let d = String(raw).replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '92' + d.slice(1)
  return d
}

export function buildOrderWhatsAppUrl(order) {
  const lines = order.lines || []
  const items = lines
    .map((l) => `• ${l.qty}× ${l.name} — ${formatPrice(l.price * l.qty)}`)
    .join('\n')
  const c = order.customer || {}
  const msg = [
    `New order for ${site.name} (${site.deliveryArea})`,
    '',
    `Order #${order.id}`,
    order.status ? `Status: ${order.statusLabel || order.status}` : null,
    `Track: ${site.siteUrl}/order/${order.id}`,
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.block ? `Block: ${c.block}` : null,
    c.houseStreet ? `House/Street: ${c.houseStreet}` : null,
    c.address ? `Full address: ${c.address}` : null,
    c.mapUrl ? `Pin: ${c.mapUrl}` : null,
    c.latitude && c.longitude ? `Coordinates: ${c.latitude}, ${c.longitude}` : null,
    order.deliverySlot || c.deliverySlot ? `Delivery time: ${order.deliverySlot || c.deliverySlot}` : null,
    order.orderSource || c.orderSource ? `Heard from: ${order.orderSource || c.orderSource}` : null,
    c.comments ? `Notes: ${c.comments}` : null,
    '',
    'Items:',
    items || '(empty)',
    '',
    `Total: ${formatPrice(order.subtotal)}`,
    `Payment: ${order.payment || 'Cash on Delivery'}`,
    '',
    `Placed from ${site.siteUrl}`
  ]
    .filter(Boolean)
    .join('\n')

  const num = normalizeWhatsAppNumber(site.whatsapp)
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
}