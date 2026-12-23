<script setup>
import { computed, ref, shallowRef } from "vue";
import { RouterLink } from "vue-router";
import ShopPlan from "./ShopPlan.vue";
import { buildCards, layOut, pinsFor } from "../demo/board.js";
import { buildHunt, frameOf } from "../demo/hunt.js";

const props = defineProps({ sample: { type: Object, required: true } });

const TEAMS = [
  { id: "leasing", name: "Leasing", line: "Who to call before a lease ends, and which shops to fill.", work: ["renew", "fill"] },
  { id: "finance", name: "Finance", line: "Where the bill and the plan do not agree.", work: ["area", "merged"] },
  { id: "site", name: "Site team", line: "Which shops to go and look at.", work: ["label", "norecord", "nospace"] },
];
const SHOWN = 3;

const cards = buildCards(props.sample);
const { shops, halls } = buildHunt(props.sample);
const frame = frameOf(shops, halls);
const pins = pinsFor(layOut(cards));
const toneOf = Object.fromEntries(shops.map((s) => [s.id, s.tones.type]));
const jobsOf = (team) => cards.filter((c) => team.work.includes(c.id.split(":")[0]));

const team = shallowRef(TEAMS[0]);
const jobs = computed(() => jobsOf(team.value));
const shownPins = computed(() => pins.filter((p) => jobs.value.some((c) => c.id === p.id)));
const over = ref(null);
</script>

<template>
  <section class="teams" aria-labelledby="teams-title">
    <h2 id="teams-title">One plan for every team in the mall.</h2>
    <div class="view">
      <div class="names" role="group" aria-label="Team">
        <button v-for="t in TEAMS" :key="t.id" type="button" :data-team="t.id" :aria-pressed="team === t" @click="team = t; over = null">
          {{ t.name }}<span>{{ jobsOf(t).length }} jobs</span>
        </button>
      </div>
      <div class="show">
        <p class="line">{{ team.line }}</p>
        <div class="both">
          <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="frame" lens="type" :selected="over" :pins="shownPins" :live="false" brief />
          <ul :key="team.id">
            <li v-for="c in jobs.slice(0, SHOWN)" :key="c.id" @pointerenter="over = c.shop" @pointerleave="over = null">
              <b :class="toneOf[c.shop] ?? 'empty'">{{ c.code }}</b>
              <div><strong>{{ c.title }}</strong><p>{{ c.next }}</p></div>
            </li>
            <li v-if="jobs.length > SHOWN" class="more"><RouterLink to="/demo#board">{{ jobs.length - SHOWN }} more on the board</RouterLink></li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.teams { --ink: #17172b; --blue: #2b4dff; max-width: 1280px; box-sizing: border-box; margin: 0 auto; padding: 110px 32px 40px; color: var(--ink); }
h2, p, ul { margin: 0; padding: 0; list-style: none; }
h2 { max-width: 11em; font-size: clamp(36px, 4.6vw, 64px); line-height: 1; font-weight: 600; letter-spacing: -0.042em; text-wrap: balance; color: #0b0b0f; }
.view { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 32px; margin-top: 44px; }
.names { display: grid; align-content: start; gap: 4px; }
button { display: grid; gap: 2px; padding: 13px 16px; border: 0; border-radius: 15px; background: none; color: #55556c; font: inherit; font-size: 20px; font-weight: 620; letter-spacing: -0.02em; text-align: left; cursor: pointer; transition: background 160ms ease; }
button span { font-size: 13px; font-weight: 500; letter-spacing: 0; }
button:hover { background: #f3f2fa; }
button[aria-pressed="true"] { background: var(--ink); color: #fff; }
button:focus-visible, a:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }
.show { min-width: 0; padding: 26px; border-radius: 26px; background: #f3f2fa; }
.line { font-size: 23px; line-height: 1.2; font-weight: 620; letter-spacing: -0.028em; text-wrap: balance; }
.both { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 24px; margin-top: 22px; }
.both :deep(.shop-plan) { display: block; align-self: start; width: 100%; border-radius: 14px; }
.both ul { display: grid; align-content: start; gap: 8px; min-height: 338px; }
li { display: grid; grid-template-columns: auto 1fr; align-items: start; gap: 11px; padding: 13px; border-radius: 14px; background: #fff; animation: arrive 360ms cubic-bezier(0.25, 0.9, 0.3, 1) backwards; }
li:nth-child(2) { animation-delay: 60ms; } li:nth-child(3) { animation-delay: 120ms; }
li b { padding: 2px 7px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px var(--ink); font-size: 13px; font-weight: 700; }
li strong { font-size: 15px; line-height: 1.3; font-weight: 650; }
li p { margin-top: 3px; font-size: 13px; line-height: 1.4; color: #55556c; }
.more { display: block; padding: 4px 2px; background: none; font-size: 14px; font-weight: 600; }
.more a { display: inline-block; padding: 8px 0; color: #2340d8; }
.empty { background: #fff; } .food { background: #ff9a7a; } .style { background: #ff9fd6; } .care { background: #6fdcae; } .family { background: #ffd65c; }
@keyframes arrive { from { opacity: 0; transform: translateX(-22px); } }
@media (max-width: 980px) {
  .view { grid-template-columns: minmax(0, 1fr); gap: 14px; margin-top: 30px; }
  .names { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .both { grid-template-columns: minmax(0, 1fr); gap: 14px; }
}
@media (max-width: 700px) {
  .teams { padding: var(--phone-above) var(--phone-gutter) 0; }
  h2 { font: var(--phone-head); letter-spacing: -0.03em; }
  .view { gap: 16px; margin-top: 32px; }
  button { padding: 11px 12px; font-size: 16px; }
  .show { padding: 28px 20px; border-radius: 24px; }
  .line { font-size: 20px; line-height: 1.25; letter-spacing: -0.02em; }
  .both { gap: 24px; }
  .both ul { gap: 12px; }
  li:not(.more) { padding: 16px; }
}
@media (prefers-reduced-motion: reduce) { li { animation: none; } button { transition: none; } }
</style>
