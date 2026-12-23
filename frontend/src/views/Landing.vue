<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import AccessForm from "../components/AccessForm.vue";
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

const access = ref(null);

function showStory() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector("#how").scrollIntoView({ behavior: still ? "auto" : "smooth" });
}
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
        <button class="solid compact" type="button" @click="access.open()">Request access</button>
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
          <button class="nav-link large" type="button" @click="access.open()">Request access</button>
        </div>
      </section>
    </main>

    <SiteFooter />

    <AccessForm ref="access" />
  </div>
</template>

<style scoped>
.page {
  --paper: var(--st-paper, #ffffff);
  --ink: var(--st-ink, #0b0b0f);
  --muted: var(--st-muted, #6e6e73);
  /* The phone layout, up to 700px: one side margin, one gap above each section and one heading size. */
  --phone-gutter: 20px;
  --phone-above: 104px;
  --phone-head: 600 28px/1.15 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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
.solid {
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
.brand:focus-visible {
  outline: 3px solid rgba(17, 18, 22, 0.3);
  outline-offset: 3px;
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

@media (max-width: 680px) {
  .bar {
    padding: 18px;
  }

  .bar .nav-link {
    display: none;
  }

}

@media (max-width: 700px) {
  .bar {
    padding: 18px var(--phone-gutter);
  }

  .solid.compact {
    min-height: 44px;
    margin-block: -4px;
  }

  .finish {
    padding: var(--phone-above) var(--phone-gutter) 112px;
  }

  .finish h2 {
    font: var(--phone-head);
    letter-spacing: -0.03em;
  }

  .finish p {
    margin: 14px 0 28px;
    font-size: 17px;
  }

  .finish div {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (prefers-reduced-motion: reduce) {
  .solid {
    transition: none;
  }
}
</style>
