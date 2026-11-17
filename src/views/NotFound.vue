<template>
  <section class="nf">
    <h1>404</h1>
    <p>We couldn’t find the page you were looking for.</p>
    <RouterLink to="/" class="btn">Back to menu</RouterLink>
  </section>
</template>
<style scoped>
.nf { text-align: center; padding: 80px 16px; background: #fff; }
h1 { font-size: 4rem; font-weight: 800; color: var(--background-color); }
p { margin: 8px 0 24px; color: #4b5563; }
.btn { display: inline-block; padding: 12px 24px; border-radius: 999px; background: var(--background-color); color: #fff; font-weight: 600; }
</style>
