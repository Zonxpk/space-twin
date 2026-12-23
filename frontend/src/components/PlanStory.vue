<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import ShopPlan from "./ShopPlan.vue";
import StatusGlyph from "./StatusGlyph.vue";
import { COLUMNS, buildCards, layOut, pinsFor } from "../demo/board.js";
import { LENSES, buildHunt, sharedStart } from "../demo/hunt.js";
import { readSpaces } from "../demo/plan.js";

const props = defineProps({ sample: { type: Object, required: true } });

const { shops, halls, hunt } = buildHunt(props.sample);
const cards = buildCards(props.sample);
const lettable = readSpaces(props.sample).filter((s) => s.lettable);
const read = lettable.filter((s) => s.label).length;
const start = sharedStart(shops.map((s) => s.code));
const count = (type) => cards.filter((c) => c.type === type).length;
const costly = hunt[0];

const beats = [
  {
    id: "scan",
    name: "Scan",
    title: "It reads the plan you already have.",
    body: `Space Twin straightens the scan, reads the text and traces every wall. On this copy, ${read} of ${lettable.length} shop labels came through. The rest were too worn.`,
  },
  {
    id: "check",
    name: "Check",
    title: "Then it checks the rent roll.",
    body: `Each measured shop is compared with the area you bill. ${hunt.length} things did not match. One is ${costly.code}, where ${costly.card.value} a month may be going unbilled.`,
  },
  {
    id: "assign",
    name: "Assign",
    title: "Every problem becomes a job.",
    body: `Add ${count("renew")} leases that end within six months and ${count("fill")} empty shops, and the board holds ${cards.length} cards. Each one is pinned to its shop.`,
  },
  {
    id: "settle",
    name: "Settle",
    title: "The plan shows what is left.",
    body: "Move a card and its pin changes. A person decides each one, because only the lease can settle the money.",
  },
];

const SETTLED = { label: "done", merged: "waiting", area: "waiting", norecord: "doing" };
const settling = cards.filter((c) => c.type === "billing").map((c) => ({ id: c.id, to: SETTLED[c.id.split(":")[0]] }));
const boards = { assign: layOut(cards), settle: layOut(cards, settling) };

const FRAME = [80, 176, 1840, 1056];
const lens = LENSES[0];
const tone = Object.fromEntries(shops.map((s) => [s.id, s.tones[lens.id]]));
const unreadShops = new Set(shops.filter((s) => !s.readable).map((s) => s.id));

const active = ref("scan");
const root = ref(null);
const board = computed(() => boards[active.value] ?? null);
const unread = computed(() => (active.value === "check" ? unreadShops : new Set()));
const pins = computed(() => {
  if (board.value) return pinsFor(board.value);
  return active.value === "check" ? hunt.map((s) => ({ id: cards.find((c) => c.type === "billing" && c.shop === s.id).id, shop: s.id, status: "check" })) : [];
});
const [x0, y0, x1, y1] = costly.bounds;
const tokens = props.sample.tokens.map((t) => t.box).filter(([, y]) => y > FRAME[1] && y < FRAME[1] + FRAME[3]);

/** Chips slide between columns, and a new chip starts from its shop on the plan. */
watch(active, async () => {
  const chips = () => [...root.value.querySelectorAll("[data-chip]")];
  const before = new Map(chips().map((el) => [el.dataset.chip, el.getBoundingClientRect()]));
  await nextTick();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  chips().forEach((el, i) => {
    const to = el.getBoundingClientRect();
    const known = before.get(el.dataset.chip);
    const from = known ?? root.value.querySelector(`[data-shop="${el.dataset.shopId}"] polygon`).getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    if (!dx && !dy) return;
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${known ? 1 : 1.5})` }, { transform: "none" }],
      { duration: 620, delay: known ? 0 : i * 45, easing: "cubic-bezier(0.3, 0.8, 0.25, 1)", fill: "backwards" },
    );
  });
});

let observer;
onMounted(() => {
  const narrow = window.matchMedia("(max-width: 900px)").matches;
  observer = new IntersectionObserver(
    (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => { active.value = e.target.dataset.beat; }),
    { rootMargin: narrow ? "-72% 0px -27% 0px" : "-50% 0px -49% 0px" },
  );
  root.value.querySelectorAll("[data-beat]").forEach((el) => observer.observe(el));
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section id="how" ref="root" class="story" aria-labelledby="how-title">
    <h2 id="how-title">From a worn scan to a finished job.</h2>
    <div class="track">
      <figure class="scene" :class="`at-${active}`">
        <div class="paper">
          <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="FRAME" :lens="lens.id" :unread="unread" :pins="pins" :live="false" brief>
            <template #default="{ k }">
              <g v-if="active === 'scan'" class="tokens">
                <rect v-for="([x, y, w, h], i) in tokens" :key="i" :x="x - 6" :y="y - 5" :width="w + 12" :height="h + 10" rx="5" :style="{ animationDelay: `${i * 16}ms` }" />
              </g>
              <g v-if="active === 'check'" class="mark">
                <rect :x="x0" :y="y0" :width="x1 - x0" :height="y1 - y0" :stroke-width="9 * k" />
                <g :transform="`translate(${(x0 + x1) / 2} ${k > 1.4 ? y0 + (y1 - y0) * 0.55 : y1 - 34 * k}) scale(${k})`">
                  <rect class="size" x="-76" y="-23" width="152" height="46" rx="9" /><text y="10">{{ costly.area }} sqm</text>
                </g>
              </g>
            </template>
          </ShopPlan>
        </div>
        <div class="strip" aria-hidden="true">
          <div v-for="c in COLUMNS" :key="c.id" :class="{ quiet: !board }">
            <p><svg viewBox="-35 -35 70 70"><StatusGlyph :status="c.id" /></svg><span>{{ c.short ?? c.name }}</span></p>
            <ul>
              <li v-for="card in board?.[c.id]" :key="card.id" :data-chip="card.id" :data-shop-id="card.shop" :class="tone[card.shop]"><span v-if="card.code.startsWith(start)">{{ start }}</span>{{ card.code.startsWith(start) ? card.code.slice(start.length) : card.code }}</li>
            </ul>
          </div>
        </div>
        <figcaption class="hidden">One sample floor plan. It changes from a scan to coloured shops, then to pins that match the cards on a leasing board.</figcaption>
      </figure>
      <ol>
        <li v-for="b in beats" :key="b.id" :data-beat="b.id" :class="{ on: active === b.id }">
          <p>{{ b.name }}</p>
          <h3>{{ b.title }}</h3>
          <p>{{ b.body }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.story { --ink: #17172b; --blue: #2b4dff; max-width: 1280px; margin: 0 auto; padding: 72px 32px 40px; color: var(--ink); }
h2, h3, p, ol, ul, figure { margin: 0; padding: 0; list-style: none; }
h2 { max-width: 13em; font-size: clamp(36px, 4.6vw, 64px); line-height: 1; font-weight: 600; letter-spacing: -0.042em; text-wrap: balance; color: #0b0b0f; }
.track { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 370px); gap: 64px; }
.scene { position: sticky; top: max(20px, calc(50svh - 345px)); align-self: start; width: min(100%, calc((100svh - 210px) * 1.74)); margin-top: 48px; }
.paper { overflow: hidden; border-radius: 14px; background: #f1f1f2; box-shadow: 0 34px 70px -34px rgba(50, 28, 110, 0.5), 0 3px 12px rgba(50, 28, 110, 0.12); }
.at-scan :deep(:is(.hall, .shop)) { opacity: 0; }

.tokens rect { fill: rgba(43, 77, 255, 0.16); stroke: var(--blue); stroke-width: 4; animation: appear 260ms ease both; }
.mark > rect { fill: none; stroke: var(--blue); }
.mark { animation: appear 260ms ease 500ms both; }
.size { fill: var(--blue); }
.mark text { fill: #fff; font-size: 29px; font-weight: 600; text-anchor: middle; }
@keyframes appear { from { opacity: 0; } }

.strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 14px; }
.strip > div { min-height: 142px; padding: 10px; border-radius: 14px; background: #f0eef9; transition: opacity 300ms ease; }
.strip > .quiet { opacity: 0.5; }
.strip p { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; white-space: nowrap; }
.strip svg { flex: none; width: 18px; height: 18px; }
.strip ul { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 9px; }
.strip li { padding: 3px 7px; border-radius: 7px; box-shadow: inset 0 0 0 1.5px var(--ink); background: #fff; font-size: 13px; font-weight: 700; letter-spacing: -0.02em; }
li.food { background: #ff9a7a; } li.style { background: #ff9fd6; } li.care { background: #6fdcae; } li.family { background: #ffd65c; }

ol > li { display: flex; flex-direction: column; justify-content: center; min-height: 66svh; color: #6e6e7c; transition: color 300ms ease; }
ol > li.on { color: #45455a; }
ol p:first-child { font-size: 15px; font-weight: 600; }
ol .on p:first-child { color: #2340d8; }
h3 { margin: 8px 0 12px; font-size: 32px; line-height: 1.08; font-weight: 600; letter-spacing: -0.032em; text-wrap: balance; }
.on h3 { color: #0b0b0f; }
ol p:last-child { font-size: 18px; line-height: 1.5; text-wrap: pretty; }
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (max-width: 1100px) { .track { gap: 36px; } h3 { font-size: 27px; } }
@media (max-width: 900px) {
  .story { padding: 40px 16px 16px; }
  .track { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .scene { z-index: 1; top: 0; width: auto; margin: 20px -16px 0; padding: 8px 8px 12px; background: #fff; box-shadow: 0 14px 14px -8px #fff; }
  .paper, .strip { max-width: min(640px, 76svh); margin-inline: auto; }
  .strip { gap: 5px; margin-top: 9px; }
  .strip > div { min-height: 140px; padding: 7px 6px; border-radius: 11px; }
  .strip p { gap: 4px; font-size: 12px; }
  .strip svg { width: 14px; height: 14px; }
  .strip ul { gap: 3px; margin-top: 6px; }
  .strip li { padding: 2px 4px; border-radius: 5px; font-size: 11.5px; }
  ol > li { justify-content: flex-start; min-height: 46svh; padding: 28px 8px 0; }
  ol > li:last-child { min-height: 0; padding-bottom: 48px; }
}
@media (max-width: 700px) {
  .story { padding: var(--phone-above) var(--phone-gutter) 0; }
  h2 { font: var(--phone-head); letter-spacing: -0.03em; }
  .scene { margin: 28px calc(var(--phone-gutter) * -1) 0; padding: 12px var(--phone-gutter) 14px; }
  .strip { grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 12px; }
  .strip > div { display: flex; align-items: center; gap: 8px; min-height: 0; height: 32px; padding: 0; border-radius: 0; background: none; }
  .strip > div + div { border-top: 1px solid rgba(23, 23, 43, 0.12); }
  .strip p { flex: none; width: 82px; gap: 6px; font-size: 13px; }
  .strip svg { width: 16px; height: 16px; }
  .strip ul { flex-wrap: nowrap; gap: 4px; margin: 0; }
  .strip li { padding: 2px 4px; font-size: 12px; line-height: 18px; }
  .strip li span { display: none; }
  ol > li { padding: 28px 0 0; }
  h3 { margin: 6px 0 10px; font-size: 22px; line-height: 1.2; letter-spacing: -0.025em; }
  ol p:last-child { font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) {
  .tokens rect, .mark { animation: none; }
  .strip > div, ol > li { transition: none; }
}
</style>
