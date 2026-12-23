<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import PlanView from "./demo/PlanView.vue";
import { samples } from "../demo/samples.js";
import { readSpaces, reconcile } from "../demo/plan.js";

defineEmits(["watch"]);

const sample = samples[0];
const decisions = Object.fromEntries(reconcile(sample).issues.map((i) => [i.id, i.options[0].id]));
const { units, issues } = reconcile(sample, { decisions });
const spaces = readSpaces(sample);
const find = issues.find((i) => i.kind === "area" && i.monthly > 0);
const { unit, row } = find;

const frame = [60, 84, 1300, 866];
const REST = 32;
const wipe = ref(REST);
const label = { x: (unit.bounds[0] + unit.bounds[2]) / 2, y: unit.bounds[1] + 74 };
const extra = (unit.area - row.billedArea).toFixed(1);
const money = `฿${find.monthly.toLocaleString("en-US")}`;
const worst = `${(sample.quality.maxAreaError * 100).toFixed(1)}%`;
const spoken = computed(() => `${100 - Math.round(wipe.value)}% checked plan`);

let animation;
function stop() {
  cancelAnimationFrame(animation);
}
onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = performance.now() + 500;
  wipe.value = 100;
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / 1700));
    wipe.value = 100 - (100 - REST) * (1 - (1 - t) ** 3);
    if (t < 1) animation = requestAnimationFrame(tick);
  };
  animation = requestAnimationFrame(tick);
});
onBeforeUnmount(stop);
</script>

<template>
  <header id="top" class="hero">
    <div class="hero-copy">
      <h1>Find the rent hiding in your floor plan.</h1>
      <p class="hero-sub">
        Space Twin measures every shop on a scanned mall plan, then checks it against what you bill.
      </p>
      <div class="hero-actions">
        <RouterLink class="primary" to="/demo">Try the demo</RouterLink>
        <button class="secondary" type="button" @click="$emit('watch')">See how it works</button>
      </div>
      <p class="hero-note">No sign-up. The mall and its tenants are invented.</p>
    </div>

    <figure class="proof">
      <div class="compare" :style="{ '--wipe': `${wipe}%` }">
        <svg class="before" :viewBox="frame.join(' ')" aria-hidden="true">
          <image :href="sample.image" :width="sample.width" :height="sample.height" />
        </svg>
        <div class="after" inert>
          <PlanView :sample="sample" :spaces="spaces" :units="units" step="decide" :flagged="new Set()" :frame="frame" :highlight="unit.id" />
          <svg class="found" :viewBox="frame.join(' ')" aria-hidden="true">
            <text :x="label.x" :y="label.y">+{{ extra }} sqm</text>
          </svg>
        </div>
        <span class="tag left" :class="{ gone: wipe < 16 }">Your scan</span>
        <span class="tag right" :class="{ gone: wipe > 82 }">Checked</span>
        <span class="handle" aria-hidden="true"><i /></span>
        <input
          v-model.number="wipe"
          type="range"
          min="0"
          max="100"
          aria-label="Compare the scan with the checked plan"
          :aria-valuetext="spoken"
          @pointerdown="stop"
          @keydown="stop"
        />
      </div>
      <figcaption>
        <dl>
          <div><dt>{{ row.code }} is billed for</dt><dd>{{ row.billedArea }} sqm</dd></div>
          <div><dt>The plan measures</dt><dd>{{ unit.area }} sqm</dd></div>
          <div class="gap"><dt>Possibly unbilled</dt><dd>{{ money }} a month</dd></div>
        </dl>
        <p>Read and measured from this scan. Worst area error on this plan: {{ worst }}.</p>
      </figcaption>
    </figure>
  </header>
</template>

<style scoped>
.hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center; gap: clamp(32px, 4.5vw, 72px); max-width: 1440px; min-height: min(100dvh, 960px); margin: 0 auto; padding: 100px 64px 56px; }
h1, p, dl, dd, figure { margin: 0; }
h1 { font-size: clamp(44px, 5.5vw, 82px); line-height: 0.98; font-weight: 600; letter-spacing: -0.045em; text-wrap: balance; color: #0b0b0f; }
.hero-sub { max-width: 30em; margin-top: 28px; font-size: clamp(18px, 1.5vw, 21px); line-height: 1.45; color: #4c4c52; }
.hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; margin-top: 36px; }
.primary, .secondary { font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
.primary { padding: 15px 28px; border-radius: 999px; background: #0b0b0f; color: #fff; text-decoration: none; }
.primary:hover { background: #2a2a31; }
.secondary { padding: 8px 0; border: 0; background: none; color: #0b0b0f; }
.secondary:hover { text-decoration: underline; text-underline-offset: 4px; }
.hero-note { margin-top: 20px; font-size: 14px; color: #6e6e73; }

.proof { overflow: hidden; border: 1px solid rgba(20, 20, 24, 0.14); border-radius: 20px; background: #fff; box-shadow: 0 30px 70px -34px rgba(20, 20, 40, 0.38); }
.compare { position: relative; aspect-ratio: 1300 / 866; overflow: hidden; background: #f5f5f7; }
.before, .after, .found { position: absolute; inset: 0; width: 100%; height: 100%; }
.after { background: #f5f5f7; clip-path: inset(0 0 0 var(--wipe)); }
.found text { fill: #7c2d12; font-size: 37px; font-weight: 600; text-anchor: middle; }
.handle { position: absolute; top: 0; bottom: 0; left: var(--wipe); width: 3px; margin-left: -1.5px; background: #0b0b0f; pointer-events: none; }
.handle i { position: absolute; top: 50%; left: 50%; width: 44px; height: 44px; border-radius: 50%; background: #0b0b0f; transform: translate(-50%, -50%); }
.handle i::before, .handle i::after { content: ""; position: absolute; top: 50%; width: 8px; height: 8px; border: solid #fff; border-width: 0 0 2px 2px; }
.handle i::before { left: 12px; transform: translateY(-50%) rotate(45deg); }
.handle i::after { right: 12px; transform: translateY(-50%) rotate(225deg); }
.tag { position: absolute; bottom: 14px; padding: 5px 12px; border-radius: 999px; background: rgba(255, 255, 255, 0.94); color: #0b0b0f; font-size: 13px; font-weight: 600; transition: opacity 160ms ease; pointer-events: none; }
.left { left: 14px; }
.right { right: 14px; }
.gone { opacity: 0; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.compare:has(input:focus-visible) .handle i { outline: 3px solid #4a55b8; outline-offset: 3px; }

figcaption { padding: 20px 24px; }
dl { display: grid; grid-template-columns: auto auto 1fr; gap: 12px 36px; }
dt { font-size: 14px; color: #6e6e73; }
dd { margin-top: 2px; font-size: clamp(20px, 1.9vw, 27px); font-weight: 600; letter-spacing: -0.025em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.gap { text-align: right; }
.gap dd { color: #9a3412; }
figcaption p { margin-top: 14px; font-size: 13px; color: #6e6e73; }
.primary:focus-visible, .secondary:focus-visible { outline: 3px solid #4a55b8; outline-offset: 3px; border-radius: 999px; }

@media (max-width: 1100px) {
  .hero { grid-template-columns: minmax(0, 1fr); min-height: 0; gap: 40px; padding: 120px 32px 64px; }
  h1 { max-width: 11em; }
}
@media (max-width: 560px) {
  .hero { gap: 32px; padding: 104px 20px 48px; }
  .hero-sub { margin-top: 18px; }
  .hero-actions { margin-top: 24px; }
  .hero-note { margin-top: 14px; }
  figcaption { padding: 16px; }
  dl { grid-template-columns: 1fr 1fr; gap: 14px; }
  .gap { grid-column: 1 / -1; text-align: left; }
  .gap dd { font-size: 27px; }
}
</style>
