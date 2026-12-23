<script setup>
import { RouterLink } from "vue-router";
import PlanHunt from "./PlanHunt.vue";
import { samples } from "../demo/samples.js";

defineEmits(["watch"]);
</script>

<template>
  <header id="top" class="hero">
    <div class="hero-copy">
      <h1>Find the rent hiding in&nbsp;your floor plan.</h1>
      <p class="hero-sub">Space Twin measures every shop on a scanned mall plan, then checks it against what you bill.</p>
      <div class="hero-actions">
        <RouterLink class="primary" to="/demo">Try the demo</RouterLink>
        <button class="secondary" type="button" @click="$emit('watch')">See how it works</button>
      </div>
      <p class="hero-note">No sign-up. The mall and its tenants are invented.</p>
    </div>
    <PlanHunt :sample="samples[0]" />
  </header>
</template>

<style scoped>
.hero { position: relative; z-index: 0; padding: 92px 0 72px; }
.hero-copy { padding: 0 24px; text-align: center; }
h1, p { margin: 0; }
h1 { max-width: 9.4em; margin: 0 auto; font-size: clamp(42px, 5.6vw, 80px); line-height: 0.98; font-weight: 600; letter-spacing: -0.045em; text-wrap: balance; color: #0b0b0f; }
.hero-sub { margin-top: 20px; font-size: clamp(17px, 1.4vw, 20px); line-height: 1.45; text-wrap: balance; color: #45455a; }
.hero-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 24px; margin-top: 20px; }
.primary, .secondary { font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
.primary { padding: 13px 26px; border-radius: 999px; background: #0b0b0f; color: #fff; text-decoration: none; }
.primary:hover { background: #2a2a31; }
.secondary { padding: 8px 0; border: 0; background: none; color: #0b0b0f; }
.secondary:hover { text-decoration: underline; text-underline-offset: 4px; }
.hero-note { margin: 10px 0 30px; font-size: 13px; color: #5a5a6e; }
.primary:focus-visible, .secondary:focus-visible { outline: 3px solid #2b4dff; outline-offset: 3px; border-radius: 999px; }
@media (max-width: 1230px) { .hero-note { margin-bottom: 48px; } }
@media (max-width: 700px) {
  .hero { padding: 100px 0 0; }
  .hero-copy { padding: 0 var(--phone-gutter); }
  h1 { font-size: 36px; line-height: 1.1; letter-spacing: -0.035em; }
  .hero-sub { margin-top: 16px; font-size: 16px; line-height: 1.5; }
  .hero-actions { flex-direction: column; align-items: stretch; gap: 4px; margin-top: 24px; }
  .primary { padding: 14px 26px; font-size: 16px; line-height: 22px; text-align: center; }
  .secondary { min-height: 44px; font-size: 16px; }
  .hero-note { margin: 2px 0 28px; }
}
</style>
