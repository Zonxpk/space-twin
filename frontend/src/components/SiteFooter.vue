<script setup>
import { RouterLink } from "vue-router";
import { guides } from "../content/guides.js";
</script>

<template>
  <footer class="site-footer">
    <nav aria-label="Guides">
      <RouterLink to="/demo">Demo</RouterLink>
      <RouterLink v-for="g in guides" :key="g.path" :to="g.path" :lang="g.lang">{{ g.heading }}</RouterLink>
    </nav>
    <p>Space Twin is a prototype by <a href="https://zonxpk.github.io/">Pakawat Smutkun</a>. It is not for sale.</p>
  </footer>
</template>

<style scoped>
.site-footer { padding: 32px 24px 40px; border-top: 1px solid rgba(20, 20, 24, 0.12); background: #fff; color: #6e6e73; font: 400 14px/1.6 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
nav, p { max-width: 1080px; margin: 0 auto; }
nav { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-bottom: 16px; }
a { color: #0b0b0f; text-decoration: none; }
p a { text-decoration: underline; text-underline-offset: 3px; }
a:hover { text-decoration: underline; text-underline-offset: 3px; }
a:focus-visible { outline: 3px solid #4a55b8; outline-offset: 2px; border-radius: 4px; }
@media (max-width: 700px) { .site-footer { padding-inline: var(--phone-gutter, 24px); } }
</style>
