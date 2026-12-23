<script setup>
import { RouterLink } from "vue-router";
import SiteFooter from "../components/SiteFooter.vue";
</script>

<template>
  <div>
    <main class="missing">
      <h1>This page doesn’t exist</h1>
      <p>The address may have changed. You can <RouterLink to="/demo">try the demo</RouterLink> or <RouterLink to="/">go to the home page</RouterLink>.</p>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.missing { max-width: 720px; min-height: 60vh; margin: 0 auto; padding: 96px 24px; font: 400 18px/1.6 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0b0b0f; }
h1 { margin: 0 0 16px; font-size: 40px; font-weight: 600; letter-spacing: -0.03em; }
a { color: #4a55b8; }
</style>
