<script setup>
import { computed } from 'vue'
import { footerLinks, site, faqs } from '@/data/site'

const props = defineProps({ slug: { type: String, required: true } })
const page = computed(() => footerLinks.find((l) => l.slug === props.slug))

const body = computed(() => {
  const slug = props.slug
  if (slug === 'faqs') {
    return { type: 'faq' }
  }
  if (slug === 'shipping-policy') {
    return {
      type: 'text',
      paragraphs: [
        `Montaro delivers pizza within ${site.deliveryArea} only.`,
        `Typical delivery time is ${site.deliveryTime}.`,
        'Please provide a complete address in Naya Nazimabad when you checkout.',
        'Orders are confirmed on WhatsApp at ' + site.phone + ' when you place your order online.'
      ]
    }
  }
  if (slug === 'privacy-policy') {
    return {
      type: 'text',
      paragraphs: [
        `${site.name} collects the information you enter at checkout (name, phone, address, order notes) to deliver your food.`,
        'We use your phone number to contact you about your order on WhatsApp or by call.',
        'We do not sell your personal information.',
        `Questions: WhatsApp or call ${site.phone}.`
      ]
    }
  }
  if (slug === 'terms-and-conditions') {
    return {
      type: 'text',
      paragraphs: [
        `By ordering from ${site.name} you agree to pay cash on delivery for the items in your cart.`,
        `Delivery is available only in ${site.deliveryArea}.`,
        'Prices and offers may change; the price shown at checkout applies to your order.',
        'Menu items may be unavailable without notice during peak hours.'
      ]
    }
  }
  return null
})
</script>

<template>
  <section class="cms">
    <template v-if="page">
      <h1>{{ page.title }}</h1>
      <div class="card">
        <template v-if="body?.type === 'faq'">
          <p class="intro">Pizza delivery in Naya Nazimabad — {{ site.name }}.</p>
          <dl class="faq-list">
            <template v-for="(f, i) in faqs" :key="i">
              <dt>{{ f.q }}</dt>
              <dd>{{ f.a }}</dd>
            </template>
          </dl>
        </template>
        <template v-else-if="body?.type === 'text'">
          <p v-for="(p, i) in body.paragraphs" :key="i">{{ p }}</p>
        </template>
        <template v-else>
          <p>Contact us on WhatsApp or phone: <a :href="'tel:' + site.phoneTel">{{ site.phone }}</a></p>
        </template>
      </div>
    </template>
    <template v-else>
      <h1>Page not found</h1>
      <RouterLink to="/" class="btn">Back to menu</RouterLink>
    </template>
  </section>
</template>

<style scoped>
.cms { max-width: 860px; margin: 0 auto; padding: 32px 16px 56px; }
h1 { font-size: 1.9rem; font-weight: 700; margin-bottom: 20px; color: #1b4332; }
.card { background: #fff; border: 1px solid #e5e7eb; border-radius: 20px; padding: 24px; line-height: 1.7; }
.card p { margin-bottom: 12px; }
.intro { font-weight: 600; color: #374151; }
.faq-list { display: grid; gap: 16px; margin-top: 8px; }
.faq-list dt { font-weight: 700; color: #1b4332; }
.faq-list dd { margin: 4px 0 0; color: #4b5563; }
a { text-decoration: underline; color: #1b4332; }
.btn { display: inline-block; padding: 10px 20px; border-radius: 999px; background: #f08a24; color: #fff; font-weight: 600; text-decoration: none; }
</style>