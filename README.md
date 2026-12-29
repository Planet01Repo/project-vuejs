# Montaro Pizza — Naya Nazimabad

Online ordering site for **Montaro** (`Good Food · Great Mood`) delivering pizza in **Naya Nazimabad, Karachi**.

Vue 3 + Vite + Vue Router. Cart and checkout run in the browser; placing an order opens WhatsApp with the full order summary.

## Develop

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Production build

```bash
npm run build
```

Upload the contents of **`dist/`** to your host for **`https://montaro.planet01.net`**.

### Static hosting

Configure the server so all routes fall back to `index.html` (SPA), including `/checkout`, `/pages/*`, and `/product/*`.

### Assets & env

- Images: [`public/images/`](public/images/) (`montaro-logo.png`, `montaro-poster.jpg`, …)
- Optional [`.env`](.env.example): `VITE_ASSET_BASE`, `VITE_WHATSAPP_NUMBER`

## Admin (menu, banners, SEO, orders, hours)

- **Local dev:** `npm run dev` → **http://localhost:5173/admin**
- **Production (orders + saves work):** `npm run build` then `npm start` → **http://your-host:8080/admin** (set `PORT` in env)
- Footer link **Staff admin** → `/admin` (hidden from search via `robots.txt`)

Default password: `montaro` (change with `ADMIN_PASSWORD` in `.env`)

**Namecheap shared hosting:** each `npm run build` includes **`dist/api/`** (PHP) and `.htaccess` routes `/api/*` to PHP. After upload:

1. Copy `api/local-config.sample.php` → `api/local-config.php` on the server and set your password.
2. Ensure folder `api/data/` is writable (chmod `755` or `775`) so orders can be saved.
3. Test: `https://yoursite.net/api/admin/login` should not return HTML (use browser devtools or POST from admin login).

On **static-only** hosting without PHP, admin **Save** and **Orders** will not work — use Node (`npm start`) or enable PHP as above.
- Saves to [`public/montaro-config.json`](public/montaro-config.json) and updates [`index.html`](index.html) SEO tags
- Orders are stored in [`data/orders.json`](data/orders.json), visible in **Admin → Orders**, and customers can track them at `/order/<order-id>`
- After editing on production static host: run `npm run build` and re-upload `dist/` (including `montaro-config.json`)

The live site reads **`/montaro-config.json`** on each visit — no rebuild needed for menu changes **if** that file on the server is updated (admin API writes it during local dev).

## Menu (launch)

Default content in [`public/montaro-config.json`](public/montaro-config.json):

- Medium Chicken Tikka Pizza — Rs. 500 (was Rs. 600)
- 3 Medium Chicken Tikka Pizzas — Rs. 1400
- Delivery: Naya Nazimabad only · 45–50 mins · COD
- WhatsApp: **0332-3965296**

## SEO

- [`index.html`](index.html) — meta, Open Graph, JSON-LD
- [`public/robots.txt`](public/robots.txt), [`public/sitemap.xml`](public/sitemap.xml)

After publish: add the property in Google Search Console, submit the sitemap, and create a Google Business Profile for Montaro in Naya Nazimabad.

## Structure

```
src/
  data/site.js     brand, menu, FAQs, branches
  assets/styles/   theme + base CSS
  views/           Home, Checkout, Receipt, CMS pages
  components/      header, cart, modals, WhatsApp
```