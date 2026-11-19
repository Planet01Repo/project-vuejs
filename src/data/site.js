/**
 * Everything below was read from the saved reference page.
 * Menu items for categories other than "Popular" and "11.11 Deal" are lazy-loaded by the
 * original site and were NOT present in the saved HTML – add them to `items` in `categories`.
 */
export const site = {
  name: 'Pie Guys Pizzas',
  logo: '1737385064-asdasd.webp',
  background: '1763991429-Background-image.jpg',
  phone: '021 111 743 489',
  email: 'pieguyspizzas@gmail.com',
  address: 'Shop No.5, Star Homes Block 3 25 BMCHS, Karachi.',
  mapsUrl: 'https://www.google.com/maps?q=24.881297426193047,67.06449463558207',
  playStore: 'https://play.google.com/store/apps/details?id=com.indolj.pieguyspizzas',
  appStore: 'https://apps.apple.com/us/app/pieguys-pizzas/id6736765697',
  facebook: 'https://www.facebook.com/pieguyspizzaspk/',
  instagram: 'https://www.instagram.com/pieguyspizzas/?hl=en',
  // poweredBy: 'https://www.indolj.pk/',
  whatsapp: '923001234567'   // ← replace with the store's real WhatsApp number

}

export const branches = [
  { id: 'adamjee', name: 'Adamjee Nagar Society', address: site.address, phone: site.phone }

]

export const banners = [
  { src: '1791874226-Pie-guys-launch-Web-App-Banner-v3-jpg.webp', target: null },
  { src: 'web_banner-220460-d0ad5e536f19410f4156d2f5f66412df.webp', target: 'first' },
  { src: '1790230816-Web-App-Banner-shakes-02--jpg.webp', target: 444496 },
  { src: 'web_banner-220460-ac6f1998e6b2ec0b452cc1df4d9baa7f.webp', target: null },
  { src: '1772303214-webapp-banner---1920x633.webp', target: null }
]

export const ingredientIcons = {
  Cheese: '1725626660-1231313.png',
  Chicken: '1618471361-chicken.png'
}

/** Items shown under "Popular Items" (Most ordered right now). */
export const popularItems = [
  {
    id: 'p1', name: 'Cheese Overload Pan', productCode: 'PGPCHPANSM', image: '1765473358-Cheese Overload Pan_28_11zon.webp', price: 499, oldPrice: 639, from: true, tags: ['Cheese', 'Chicken'],
    description: 'A Thick, Buttery Crust With Classic Marinara Sauce & An Extra Indulgent Layer Of Stretchy Mozzarella Cheese.',
    variants: [
      { name: 'Small', price: 499, oldPrice: 639, productCode: 'PGPCHPANSM' },
      { name: 'Medium', price: 1199, oldPrice: 1499, productCode: 'PGPCHPANMD' },
      { name: 'Large', price: 1499, oldPrice: 1949, productCode: 'PGPCHPANLG' }
    ],
    // Only what was visible in the reference screenshot (Black Olives). Add the remaining toppings / the Medium & Large groups here.
    optionGroups: [
      { name: 'Veggies Topping', variant: 'Small', optional: true, options: [{ name: 'Black Olives', price: 99 }] }
    ]
  },
  { id: 'p2', name: 'Cheesy Garlic Bread', productCode: 'PGPGRBREAD', image: '1765474318-Cheesy Garlic Bread_31_11zon.webp', price: 399, tags: ['Cheese'], description: '' },
  { id: 'p3', name: 'Pair of Pies (Medium)', productCode: 'PGPPAIRMED', image: '1765474683-Pair of Pies (Medium)_80_11zon.webp', price: 2099, description: '' },
  { id: 'p4', name: 'Pair of Pies (Large)', productCode: 'PGPPAIRLRG', image: '1765474750-Pair of Pies (Large)_79_11zon.webp', price: 2699, description: '' }
]

export const categories = [
  {
    id: 445478, name: '11.11 Deal', icon: '1794170575-CATEGORY-ICON-11.png', banner: '1794170565-Web-App-Banner-jpg.webp', items: [
      { id: 'd1', name: '11.11 - One Big Pie', productCode: 'PGP1111PIE', description: '1 Large Pizza', image: '1794170720-Pop-up-Banner--pizza-jpg.jpeg', price: 1111, oldPrice: 1949, discount: 43 },
      { id: 'd2', name: '11.11 - Shakes Duo', productCode: 'PGP1111SHK', description: '2 Shakes', image: '1794171087-ecom-image-shakes-jpg.jpeg', price: 1111, oldPrice: 1398, discount: 21 }
    ]
  },
  { id: 442679, name: 'Branch Special', icon: null, banner: '1787034424-exclusivepickscopy.jpg.webp', items: [] },
  { id: 438293, name: 'Buy 1 Get 1 Free', icon: '1784546635-Category-Icon.webp', banner: '1784546630-category-banner.webp', items: [] },
  { id: 427133, name: 'PGP BOXES', icon: '1757323016-icons pgp boxed copy.jpg', banner: '1757323010-pgp box copy.webp', items: [] },
  { id: 418814, name: 'Pair of Pies', icon: '1738652483-PAIR-OF-PIES-ICON.jpg', banner: '1738649883-PAIR-OF-PIES.webp', items: [] },
  { id: 418805, name: 'Combos', icon: '1738652447-COMBOS.jpg', banner: '1738652437-combos banner.webp', items: [] },
  { id: 431118, name: 'Thin & Crispy Crust', icon: '1766563917-thin-crust-icon-2-copy.jpg', banner: '1766562651-CATEGORY BANNER copy.webp', items: [] },
  { id: 418072, name: 'Pan Pizzas', icon: '1726827737-Artboard 3.png', banner: '1727785065-Pan Pizzas.webp', items: [] },
  { id: 418073, name: 'New York Style', icon: '1726827743-Artboard 2.png', banner: '1727785070-NY Style Pizzas.webp', items: [] },
  { id: 433025, name: 'Pizzawiches', icon: '1772302802-category-icon-02.png', banner: '1772302792-PIZZAW.webp', items: [] },
  { id: 418074, name: 'Pasta', icon: '1726827750-Artboard 9.png', banner: '1727785076-Pasta.webp', items: [] },
  { id: 434439, name: 'Wings', icon: '1777300556-wings-jpg.jpeg', banner: '1776852056-Category-Banner-05-V3-jpg.webp', items: [] },
  { id: 418075, name: 'Sides', icon: '1726827756-Artboard 10.png', banner: '1727785081-Sides.webp', items: [] },
  { id: 418076, name: 'Sweet Endings', icon: '1726827797-Artboard 6.png', banner: '1793183862-IMG-4766.webp', items: [] },
  { id: 444496, name: 'Shaketastic', icon: '1790227836-CATEGORY-ICON-shakes.png', banner: '1790227775-Catergory-shakes-banner-02.jpg.webp', items: [] },
  { id: 432462, name: 'Summer Sips', icon: '1770996747-Category-Icon.png', banner: '1770996726-Catergory-banner-jpg.webp', items: [] },
  { id: 418077, name: 'Dips', icon: '1726827770-Artboard 8.png', banner: '1727785093-Dips.webp', items: [] },
  { id: 418078, name: 'Beverages', icon: '1726827776-Artboard 5.png', banner: '1741245590-drinks.webp', items: [] }
]

export const footerLinks = [
  { slug: 'privacy-policy', title: 'Privacy Policy' },
  { slug: 'faqs', title: 'FAQs' },
  { slug: 'shipping-policy', title: 'Shipping Policy' },
  { slug: 'terms-and-conditions', title: 'Terms And Conditions' }
]

/** Every orderable item we know about (used by search + the placeholder rotation). */
export const allItems = () => [...popularItems, ...categories.flatMap((c) => c.items)]
