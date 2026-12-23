<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { RouterLink } from "vue-router";
import ShopPlan from "./ShopPlan.vue";
import { LENSES, buildHunt } from "../demo/hunt.js";

const props = defineProps({ sample: { type: Object, required: true } });

const { shops, halls, hunt } = buildHunt(props.sample);
const WIDE = [40, 166, 1920, 1120];
const FIT = [80, 176, 1840, 1056];
const CLOSE = [1000, 574];

const lens = ref(LENSES[0]);
const found = reactive(new Set([hunt[0].id]));
const selected = ref(hunt[0]);
const phase = ref("ready");
const guide = ref(hunt[0]);
const guided = ref(true);
const narrow = ref(false);
const frame = ref(WIDE);
const zoomed = ref(false);

const centre = ({ bounds: [x0, y0, x1, y1] }) => [(x0 + x1) / 2, (y0 + y1) / 2];
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const unread = computed(() => new Set(shops.filter((s) => !s.readable && !found.has(s.id)).map((s) => s.id)));
const pins = computed(() => (phase.value === "ready" ? hunt.filter((s) => !found.has(s.id)).map((s) => ({ id: s.id, shop: s.id, status: "check" })) : []));
const allFound = computed(() => found.size === hunt.length);
const card = computed(() => selected.value.card);
const box = computed(() => {
  const [x0, y0, x1, y1] = selected.value.bounds;
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0, corners: [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] };
});
const aside = computed(() => selected.value.bounds[2] > 1500 && selected.value.bounds[1] < 600);
const cursor = computed(() => {
  const [x0, y0, x1, y1] = guide.value.bounds;
  const at = phase.value === "ready" ? [x0 + (x1 - x0) * 0.74, y0 + (y1 - y0) * (y0 > 700 ? 0.2 : 0.72)] : [1250, 1080];
  const [left, top, width, height] = frame.value;
  return { left: `${((at[0] - left) / width) * 100}%`, top: `${((at[1] - top) / height) * 100}%` };
});

let flight;
function show(shop, instant) {
  cancelAnimationFrame(flight);
  zoomed.value = narrow.value && Boolean(shop);
  let goal = narrow.value ? FIT : WIDE;
  if (zoomed.value) {
    const [x, y] = centre(shop);
    const [w, h] = CLOSE;
    goal = [clamp(x - w / 2, FIT[0], FIT[0] + FIT[2] - w), clamp(y - h / 2, FIT[1], FIT[1] + FIT[3] - h), w, h];
  }
  const from = frame.value;
  if (instant || still()) return (frame.value = goal);
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 600);
    const eased = 1 - (1 - t) ** 3;
    frame.value = goal.map((n, i) => from[i] + (n - from[i]) * eased);
    if (t < 1) flight = requestAnimationFrame(tick);
  };
  flight = requestAnimationFrame(tick);
}

let timers = [];
function finishIntro() {
  timers.forEach(clearTimeout);
  timers = [];
  phase.value = "ready";
}

function pick(shop) {
  finishIntro();
  guided.value = false;
  selected.value = shop;
  if (shop.problem) found.add(shop.id);
  if (narrow.value) show(shop);
}
function pickNext() {
  const next = hunt.find((s) => !found.has(s.id));
  pick(next);
  guide.value = next;
  guided.value = true;
}

let media;
function resize() {
  narrow.value = media.matches;
  show(null, true);
}
onMounted(() => {
  media = window.matchMedia("(max-width: 700px)");
  media.addEventListener("change", resize);
  resize();
  if (still()) return;
  phase.value = "scan";
  timers = [
    setTimeout(() => { phase.value = "read"; }, 600),
    setTimeout(finishIntro, 2500),
  ];
});
onBeforeUnmount(() => {
  media?.removeEventListener("change", resize);
  timers.forEach(clearTimeout);
  cancelAnimationFrame(flight);
});
</script>

<template>
  <div class="hunt" :class="`is-${phase}`">
    <div class="glow" aria-hidden="true" />
    <div class="sheet">
      <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="frame" :lens="lens.id" :selected="selected.id" :unread="unread" :pins="pins" @pick="pick" @pin="pick(hunt.find((s) => s.id === $event.shop))">
        <template #default="{ k }">
          <g v-if="phase === 'ready'" class="mark">
            <rect class="outline" :x="box.x" :y="box.y" :width="box.width" :height="box.height" :stroke-width="8 * k" />
            <rect v-for="([x, y], i) in box.corners" :key="i" class="corner" :x="x - 12 * k" :y="y - 12 * k" :width="24 * k" :height="24 * k" :stroke-width="6 * k" />
            <g :transform="`translate(${box.x + box.width / 2} ${k > 1.4 && box.height > 200 ? box.y + box.height * 0.67 : box.y + box.height + 35 * k}) scale(${k})`">
              <rect class="size" x="-76" y="-23" width="152" height="46" rx="9" />
              <text class="size-text" y="10">{{ selected.area }} sqm</text>
            </g>
          </g>
        </template>
      </ShopPlan>
      <button v-if="zoomed" class="whole" type="button" @click="show(null)">Whole plan</button>
      <div v-show="guided" class="cursor" :style="cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M3 2l18 8-8 3-3 8z" /></svg>
        <b>Space Twin</b>
      </div>
    </div>

    <section class="glass panel" :class="{ aside }" aria-label="Selected shop">
      <div aria-live="polite">
        <h2>{{ card.title }}</h2>
        <dl>
          <div v-for="[label, value] in card.rows" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
        </dl>
        <div v-if="card.bars" class="bars" aria-hidden="true" :style="{ '--share': `${(card.bars[0] / card.bars[1]) * 100}%` }"><i /><i /></div>
        <p class="value" :class="{ words: !card.value.startsWith('฿') }">{{ card.value }}</p>
        <p class="note">{{ card.note }}</p>
      </div>
      <RouterLink v-if="allFound" class="next" to="/demo">Settle them in the demo</RouterLink>
      <button v-else class="next" type="button" @click="pickNext">Find the next one</button>
      <p class="count">{{ found.size }} of {{ hunt.length }} problems found</p>
    </section>

    <div class="glass bar">
      <div class="lenses" role="group" aria-label="Colour the plan by">
        <button v-for="l in LENSES" :key="l.id" type="button" :aria-pressed="l.id === lens.id" @click="lens = l">{{ l.name }}</button>
      </div>
      <ul>
        <li v-for="k in lens.key" :key="k.name"><i :class="k.tone" />{{ k.name }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.hunt { --ink: #17172b; --blue: #2b4dff; --look: #ff3366; position: relative; width: min(1080px, 100% - 296px); margin: 0 auto; color: var(--ink); }
h2, p, dl, dd, ul { margin: 0; padding: 0; }

.glow { position: absolute; z-index: -1; left: 50%; top: -106px; width: 100vw; height: 880px; overflow: hidden; transform: translateX(-50%); mask-image: radial-gradient(66% 408px at 50% 418px, #000 60%, transparent 100%); }
.glow::before { content: ""; position: absolute; inset: -80px -12%; background: radial-gradient(42% 480px at 8% 570px, #ffb27a 0 22%, transparent 100%), radial-gradient(30% 320px at 96% 715px, #86b4ff 0 10%, transparent 100%), radial-gradient(42% 510px at 92% 525px, #a396ff 0 22%, transparent 100%), #f3cfee; filter: blur(38px); animation: drift 4.5s ease-out both; }
.glow::after { content: ""; position: absolute; inset: 0; opacity: 0.8; mix-blend-mode: overlay; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.1' intercept='-.55'/%3E%3CfeFuncG type='linear' slope='2.1' intercept='-.55'/%3E%3CfeFuncB type='linear' slope='2.1' intercept='-.55'/%3E%3CfeFuncA type='linear' slope='0' intercept='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E"); }
@keyframes drift { from { transform: translateY(16%) scale(0.9); } }

.sheet { position: relative; overflow: hidden; border-radius: 12px; background: #f1f1f2; box-shadow: 0 40px 80px -30px rgba(50, 28, 110, 0.45), 0 4px 14px rgba(50, 28, 110, 0.14); }
.is-scan :deep(:is(.hall, .shop)) { opacity: 0; transition: none; }

li .food { background: #ff9a7a; }
li .style { background: #ff9fd6; }
li .care { background: #6fdcae; }
li .family { background: #ffd65c; }
li .step1 { background: #d8cfff; }
li .step2 { background: #b3a4ff; }
li .step3 { background: #8b78ff; }
li .soon { background: #ff8a9f; }
li .mid { background: #ffd65c; }
li .late { background: #a8e6cb; }
li .empty { background: #fff; }

.mark { pointer-events: none; animation: appear 220ms ease-out; }
.outline { fill: none; stroke: var(--blue); }
.corner { fill: #fff; stroke: var(--blue); }
.size { fill: var(--blue); }
.size-text { fill: #fff; text-anchor: middle; font-size: 29px; font-weight: 600; }
@keyframes appear { from { opacity: 0; } }

.whole { position: absolute; left: 8px; top: 8px; min-height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--ink); color: #fff; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }

.cursor { position: absolute; pointer-events: none; transition: left 700ms cubic-bezier(0.3, 0.9, 0.3, 1), top 700ms cubic-bezier(0.3, 0.9, 0.3, 1); }
.is-scan .cursor { opacity: 0; }
.cursor svg { display: block; width: 30px; height: 30px; filter: drop-shadow(0 3px 5px rgba(20, 0, 80, 0.3)); }
.cursor path { fill: var(--look); stroke: #fff; stroke-width: 1.6; stroke-linejoin: round; }
.cursor b { position: absolute; left: 23px; top: 25px; padding: 6px 11px; border-radius: 4px 14px 14px; background: var(--look); color: #22000b; font-size: 14px; font-weight: 650; white-space: nowrap; }

.glass { background: linear-gradient(160deg, rgba(255, 255, 255, 0.84), rgba(243, 240, 255, 0.7)); backdrop-filter: blur(20px) saturate(1.8); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.65), inset 1.5px 2px 1px #fff, inset -10px -12px 22px -12px rgba(255, 255, 255, 0.95), inset 0 -14px 26px -18px rgba(92, 60, 255, 0.4), 0 24px 50px -18px rgba(40, 20, 100, 0.45); }
.panel { position: absolute; z-index: 2; top: -26px; right: -112px; display: flex; flex-direction: column; width: 272px; min-height: 326px; padding: 20px; border-radius: 24px; transition: opacity 300ms ease, transform 480ms cubic-bezier(0.3, 0.9, 0.3, 1), right 480ms cubic-bezier(0.3, 0.9, 0.3, 1); }
.panel.aside { right: 21.5%; }
.is-scan .panel, .is-read .panel { opacity: 0; transform: translateY(14px); }
.panel h2 { font-size: 19px; line-height: 1.2; font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
.panel dl { margin-top: 12px; font-size: 14px; }
.panel dl div { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; }
.panel dt { color: #45455f; }
.panel dd { font-weight: 600; font-variant-numeric: tabular-nums; }
.bars { display: grid; gap: 5px; margin-top: 7px; }
.bars i { height: 9px; border-radius: 9px; background: linear-gradient(90deg, var(--blue) var(--share), var(--look) 0); }
.bars i:first-child { width: var(--share); background: #8f8cc0; }
.value { margin-top: 12px; font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.value.words { font-size: 21px; letter-spacing: -0.025em; }
.note { margin-top: 3px; font-size: 14px; line-height: 1.4; color: #45455f; }
.next { display: block; box-sizing: border-box; width: 100%; margin-top: auto; padding: 13px; border: 0; border-radius: 14px; background: var(--blue); color: #fff; font: inherit; font-size: 15px; font-weight: 600; text-align: center; text-decoration: none; cursor: pointer; }
.panel > div { margin-bottom: 16px; }
.next:hover { background: #1c3ce6; }
.count { margin-top: 10px; font-size: 13px; text-align: center; color: #45455f; font-variant-numeric: tabular-nums; }

.bar { position: sticky; z-index: 2; bottom: 22px; display: flex; align-items: center; gap: 18px; width: max-content; max-width: 100%; box-sizing: border-box; margin: -80px auto 22px; padding: 7px 20px 7px 7px; border-radius: 20px; }
.lenses { display: flex; gap: 2px; }
.lenses button { padding: 12px 13px; border: 0; border-radius: 13px; background: none; color: var(--ink); font: inherit; font-size: 14px; font-weight: 600; white-space: nowrap; cursor: pointer; }
.lenses button:hover { background: rgba(255, 255, 255, 0.55); }
.lenses button[aria-pressed="true"] { background: #fff; box-shadow: 0 1px 4px rgba(40, 20, 100, 0.25); }
.bar ul { display: flex; flex-wrap: wrap; gap: 4px 14px; padding-left: 18px; border-left: 1px solid rgba(23, 23, 43, 0.18); list-style: none; font-size: 13px; font-weight: 600; }
.bar li { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.bar li i { width: 12px; height: 12px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.next:focus-visible, .whole:focus-visible, .lenses button:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

@media (max-width: 1399px) {
  .bar { margin-left: 12px; }
}
@media (max-width: 1230px) {
  .hunt { width: auto; margin: 0 32px; }
  .panel { right: -14px; }
  .bar { max-width: calc(100% - 290px); }
}
@media (max-width: 860px) {
  .bar { flex-direction: column; align-items: flex-start; gap: 10px; padding-bottom: 12px; }
  .bar ul { padding-left: 13px; border: 0; }
}
@media (max-width: 700px) {
  .hunt { display: grid; gap: 12px; margin: 0 16px; }
  .sheet { margin: 0 -8px; }
  .cursor b { display: none; }
  .panel, .panel.aside { position: static; order: 1; width: auto; min-height: 0; transform: none; }
  .bar { position: static; order: 2; align-items: stretch; gap: 12px; width: auto; max-width: none; margin: 0; padding: 7px 7px 14px; }
  .lenses button { flex: 1; padding: 12px 4px; }
  .bar ul { padding: 0 9px; border: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .glow::before, .mark { animation: none; }
  .panel, .cursor { transition: none; }
}
</style>
