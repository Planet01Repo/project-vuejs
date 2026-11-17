const BASE = import.meta.env.VITE_ASSET_BASE || 'https://assets.indolj.io/upload/'

/** Resolve an image file name (as used by the reference site) to a URL. */
export const img = (name) => (/^(https?:)?\/\//.test(name) || name.startsWith('/') ? name : BASE + encodeURI(name))

/** Neutral pizza-coloured placeholder, used when an original image can't be loaded. */
export const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f3ece8"/><circle cx="200" cy="200" r="110" fill="#f8bc00" opacity=".55"/><circle cx="200" cy="200" r="110" fill="none" stroke="#cc3e27" stroke-width="10" opacity=".7"/><circle cx="165" cy="170" r="16" fill="#cc3e27" opacity=".7"/><circle cx="230" cy="190" r="16" fill="#cc3e27" opacity=".7"/><circle cx="195" cy="240" r="16" fill="#cc3e27" opacity=".7"/></svg>`
  )

/** Wide variant (1920x633, the banner ratio used by the reference site). */
export const PLACEHOLDER_WIDE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 633"><rect width="1920" height="633" fill="#f3ece8"/><circle cx="960" cy="316" r="200" fill="#f8bc00" opacity=".55"/><circle cx="960" cy="316" r="200" fill="none" stroke="#cc3e27" stroke-width="12" opacity=".7"/><circle cx="900" cy="270" r="26" fill="#cc3e27" opacity=".7"/><circle cx="1010" cy="300" r="26" fill="#cc3e27" opacity=".7"/><circle cx="950" cy="380" r="26" fill="#cc3e27" opacity=".7"/></svg>`
  )

export function onImgError(e) {
  if (e.target.dataset.fallback) return
  e.target.dataset.fallback = '1'
  e.target.src = e.target.dataset.wide ? PLACEHOLDER_WIDE : PLACEHOLDER
}

// The reference site prints plain numbers with no thousands separator (e.g. "Rs. 2099").
export const formatPrice = (n) => `Rs. ${n}`

/** URL slug used by the reference site: "Cheese Overload Pan" -> "Cheese-Overload-Pan". */
export const slugify = (name) => name.replace(/[()]/g, '').trim().replace(/\s+/g, '-')
