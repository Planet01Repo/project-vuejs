<script setup>
import { computed } from 'vue'
import { footerLinks, site } from '@/data/site'

const props = defineProps({ slug: { type: String, required: true } })
const page = computed(() => footerLinks.find((l) => l.slug === props.slug))
</script>

<template>
  <section class="cms">
    <template v-if="page">
      <h1>{{ page.title }}</h1>
      <div class="card">
        <p>The full text of our {{ page.title }} is being updated. For any questions in the meantime, please reach out to us:</p>
        <ul>
          <li>Phone: <a :href="'tel:' + site.phone">{{ site.phone }}</a></li>
          <li>Email: <a :href="'mailto:' + site.email">{{ site.email }}</a></li>
          <li>Address: {{ site.address }}</li>
        </ul>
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
h1 { font-size: 1.9rem; font-weight: 700; margin-bottom: 20px; }
.card { background: #fff; border: 1px solid #e5e7eb; border-radius: 20px; padding: 24px; line-height: 1.7; }
ul { margin-top: 12px; display: grid; gap: 6px; }
a { text-decoration: underline; }
.btn { display: inline-block; padding: 10px 20px; border-radius: 999px; background: var(--background-color); color: #fff; font-weight: 600; text-decoration: none; }
</style>
