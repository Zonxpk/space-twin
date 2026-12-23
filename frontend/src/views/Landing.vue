<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import Hero from "../components/Hero.vue";
import PlanStory from "../components/PlanStory.vue";
import Questions from "../components/Questions.vue";
import SiteFooter from "../components/SiteFooter.vue";
import TeamView from "../components/TeamView.vue";
import ToolGrid from "../components/ToolGrid.vue";
import { buildCards } from "../demo/board.js";
import { samples } from "../demo/samples.js";

const sample = samples[0];
const jobs = buildCards(sample).length;

const accessOpen = ref(false);
const email = ref("");
const company = ref("");
const submitted = ref(false);

function onWhitelist() {
  if (!email.value.includes("@")) return;
  submitted.value = true;
}
function openAccess() {
  accessOpen.value = true;
}
function closeAccess() {
  accessOpen.value = false;
}
function showStory() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector("#how").scrollIntoView({ behavior: still ? "auto" : "smooth" });
}
function onKeydown(event) {
  if (event.key === "Escape" && accessOpen.value) closeAccess();
}
onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <div class="page">
    <nav class="bar" aria-label="Primary navigation">
      <a class="brand" href="#top" aria-label="Space Twin home">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>Space Twin</span>
      </a>
      <div class="nav-actions">
        <RouterLink class="nav-link" to="/demo">Demo</RouterLink>
        <button class="solid compact" type="button" @click="openAccess">Request access</button>
      </div>
    </nav>

    <main>
      <Hero @watch="showStory" />
      <PlanStory :sample="sample" />
      <ToolGrid :sample="sample" />
      <TeamView :sample="sample" />
      <Questions />
      <section class="finish" aria-labelledby="finish-title">
        <h2 id="finish-title">{{ jobs }} jobs on one floor. Your&nbsp;move.</h2>
        <p>Open the sample board, move a card and watch its pin change.</p>
        <div>
          <RouterLink class="solid large" to="/demo#board">Open the leasing board</RouterLink>
          <button class="nav-link large" type="button" @click="openAccess">Request access</button>
        </div>
      </section>
    </main>

    <SiteFooter />

    <aside v-if="accessOpen" class="sheet" role="dialog" aria-modal="true" aria-labelledby="access-title" @click.self="closeAccess">
      <div class="card">
        <button class="close" type="button" aria-label="Close access request" @click="closeAccess">×</button>
        <p class="eyebrow">Invite-only preview</p>
        <h2 id="access-title">Bring us a floorplan.</h2>
        <p>Request access with a work email and the property you operate. The conversion engine is not exposed on this public page.</p>
        <form v-if="!submitted" @submit.prevent="onWhitelist">
          <label>
            <span>Work email</span>
            <input v-model="email" type="email" required autocomplete="email" placeholder="you@company.com" />
          </label>
          <label>
            <span>Property</span>
            <input v-model="company" type="text" autocomplete="organization" placeholder="Property or portfolio" />
          </label>
          <button class="solid large" type="submit">Join the whitelist</button>
        </form>
        <div v-else class="success" role="status">
          <span aria-hidden="true">✓</span>
          <p><strong>You’re on the list.</strong><br />We recorded {{ email }}.</p>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.page {
  --paper: var(--st-paper, #ffffff);
  --ink: var(--st-ink, #0b0b0f);
  --muted: var(--st-muted, #6e6e73);
  min-height: 100vh;
  overflow-x: clip;
  background: var(--paper);
  color: var(--ink);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.page :deep(*)::selection {
  background: #16161b;
  color: #fff;
}

.bar {
  position: absolute;
  z-index: 20;
  top: 0;
  left: 50%;
  display: flex;
  width: min(1380px, 100%);
  transform: translateX(-50%);
  align-items: center;
  justify-content: space-between;
  padding: 22px 34px;
}

.brand,
.nav-actions {
  display: flex;
  align-items: center;
}

.brand {
  gap: 10px;
  color: inherit;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.025em;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 18px;
  height: 18px;
  grid-template-columns: repeat(2, 1fr);
  gap: 2px;
  transform: rotate(8deg);
}

.brand-mark i {
  display: block;
  border-radius: 2px;
  background: #111216;
}

.brand-mark i:first-child {
  grid-row: 1 / span 2;
}

.nav-actions {
  gap: 8px;
}

.nav-link,
.solid,
.close {
  border: 0;
  font: inherit;
  cursor: pointer;
}

.nav-link {
  padding: 9px 12px;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 550;
  text-decoration: none;
}

.nav-link.large {
  min-height: 50px;
  color: var(--ink);
  font-size: 16px;
  font-weight: 600;
}

.nav-link:hover {
  color: var(--ink);
}

.solid {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  background: #111216;
  color: #fff;
  font-weight: 620;
  letter-spacing: -0.015em;
  text-decoration: none;
  transition: transform 180ms ease, background 180ms ease;
}

.solid:hover {
  background: #27282d;
  transform: translateY(-1px);
}

.solid.compact {
  min-height: 36px;
  padding: 0 15px;
  font-size: 13px;
}

.solid.large {
  min-height: 50px;
  padding-inline: 24px;
}

.solid:focus-visible,
.nav-link:focus-visible,
.brand:focus-visible,
.close:focus-visible,
input:focus-visible {
  outline: 3px solid rgba(17, 18, 22, 0.3);
  outline-offset: 3px;
}

.eyebrow {
  margin: 0 0 18px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 620;
  letter-spacing: 0.055em;
  text-transform: uppercase;
}

.finish {
  position: relative;
  z-index: 0;
  padding: 132px 24px 140px;
  text-align: center;
}

.finish::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: radial-gradient(44% 62% at 12% 100%, rgba(255, 178, 122, 0.75), transparent 100%), radial-gradient(48% 70% at 90% 100%, rgba(163, 150, 255, 0.8), transparent 100%), radial-gradient(60% 40% at 50% 100%, rgba(243, 207, 238, 0.9), transparent 100%);
  content: "";
}

.finish h2 {
  max-width: 11em;
  margin: 0 auto;
  font-size: clamp(38px, 5vw, 70px);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 1;
  text-wrap: balance;
}

.finish p {
  margin: 20px 0 28px;
  color: #45455a;
  font-size: 19px;
  line-height: 1.45;
}

.finish div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 16px;
}

.sheet {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(12, 13, 16, 0.45);
  backdrop-filter: blur(18px);
}

.card {
  position: relative;
  width: min(520px, 100%);
  padding: 38px;
  border: 1px solid rgba(20, 20, 24, 0.08);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 34px 100px rgba(0, 0, 0, 0.2);
}

.card .eyebrow {
  margin-bottom: 13px;
}

.card h2 {
  margin: 0;
  padding-right: 34px;
  font-size: clamp(36px, 6vw, 54px);
  font-weight: 620;
  letter-spacing: -0.06em;
  line-height: 0.98;
}

.card > p:not(.eyebrow) {
  margin: 20px 0 28px;
  color: var(--muted);
  line-height: 1.55;
}

.close {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f0f0f2;
  color: #686970;
  font-size: 22px;
  line-height: 1;
}

form {
  display: grid;
  gap: 14px;
}

label {
  display: grid;
  gap: 7px;
  color: #6f7076;
  font-size: 11px;
  font-weight: 600;
}

input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid #d8d8dc;
  border-radius: 12px;
  background: #fafafa;
  color: #111216;
  font: inherit;
  font-size: 14px;
}

form .solid {
  margin-top: 6px;
}

.success {
  display: flex;
  margin-top: 28px;
  padding: 17px;
  gap: 12px;
  align-items: center;
  border-radius: 14px;
  background: #f2f2f4;
}

.success > span {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: #17181c;
  color: #fff;
}

.success p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.success strong {
  color: var(--ink);
}

@media (max-width: 680px) {
  .bar {
    padding: 18px;
  }

  .bar .nav-link {
    display: none;
  }

  .finish {
    padding: 84px 20px 100px;
  }

  .card {
    padding: 30px 22px 24px;
    border-radius: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .solid {
    transition: none;
  }
}
</style>
