# PieGuys Pizzas – Vue 3 replica

Vue 3 (Composition API) + Vite + Vue Router, plain JavaScript and CSS. No UI framework, no TypeScript.

```bash
npm install
npm run dev        # http://10.0.0.166:8081
npm run build      # production build in /dist
```

## How this was built
Everything was derived from the saved `pieguyspizzas.com` HTML you provided:
- **Theme** – `src/assets/styles/theme.css` is generated 1:1 from the 233 CSS custom properties on the page's `<html>` element (colours, radii, button states, modal/cart/checkout tokens).
- **Layout & spacing** – the original is Tailwind; each component's CSS reproduces the exact utility values from the saved markup (paddings, sizes, breakpoints at 640 / 768 / 1024 / 1280).
- **Content** – branding, contact details, banners, 18 categories, Popular Items and the 11.11 Deal items all come from the saved page (`src/data/site.js`).

## What could NOT be taken from the saved file (please read)
1. **Stylesheets and images were not in the upload** (only the `.html`, not its `_files` folder). Typography/spacing come from the Tailwind classes in the markup; I could not compare against the original CSS or render the original side by side.
2. **Images** load from `https://assets.indolj.io/upload/<filename>` – the CDN seen in the saved page for the background image and favicon. For the other files I reconstructed URLs from the saved file names; this was **not verifiable** from my sandbox (network blocked). If a URL 404s, a placeholder is shown. To self-host, copy images to `public/images/` and set `VITE_ASSET_BASE=/images/` (see `.env.example`).
3. **Item modal** – rebuilt from a screenshot of the reference (`/product/Cheese-Overload-Pan`). Only **Cheese Overload Pan** has real size options (Small/Medium/Large) and the one topping that was visible (Black Olives, Small only); every other item opens the same modal without options. Add more via `variants` / `optionGroups` on an item in `src/data/site.js`.
4. **Menu items** – the original lazy-loads each category, so the saved page only contains **Popular Items (4)** and **11.11 Deal (2)**. The other 17 categories render their banner plus a "being updated" line. Add items to `categories[].items` in `src/data/site.js` and they appear automatically (cards, search, cart, item modal all work off that data).
5. **Fonts** – body is Poppins (as in the original). Headings on item cards use "Gotham Black" (licensed); Montserrat ExtraBold is used as the closest free substitute.
6. **Inferred, not observed** – these only exist on click in the original, so they were built from the theme tokens rather than copied: header menu dropdown, location modal (only one branch is known: Adamjee Nagar Society), cart drawer, sign-in, checkout and receipt pages, and the four policy pages (`/pages/privacy-policy`, `faqs`, `shipping-policy`, `terms-and-conditions`), whose real text was not available.
7. **No backend** – sign-in, cart and orders are stored in `localStorage` only; "Place Order" produces a local receipt (Cash on Delivery). Wire `src/store/cart.js` / `src/views/Checkout.vue` to your API (Axios) when ready. Banner click targets for slides 2–3 are guesses (slide 3 → Shaketastic).
8. Google Play / App Store badges, Visa / Mastercard marks and the Indolj logo were separate local files in the original; simple drawn equivalents are used unless you add the originals to `public/images/`.

## Structure
```
src/
  assets/styles/   theme.css (tokens) · base.css (reset, fonts, shared motion)
  components/      AlertBanner, AppHeader, PageMenu, HeroSlider, CategoryNav, CategoryDrawer,
                   SearchBar, PopularSection/Card, CategorySection, ItemCard, ItemModal,
                   CartDrawer, LocationModal, SignInModal, AppFooter, FloatingButtons, Toast
  views/           Home, CmsPage, Checkout, Receipt, NotFound
  store/           cart.js, ui.js (reactive, persisted)
  data/site.js     all content
  router/index.js
```
