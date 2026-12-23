<script setup>
import { computed, shallowRef } from "vue";
import ShopDesk from "./demo/ShopDesk.vue";
import StoryLine from "./demo/StoryLine.vue";
import ShopPlan from "./ShopPlan.vue";
import { ACTIONS, buildCards, layOut } from "../demo/board.js";
import { buildFacts, leaseMonths } from "../demo/facts.js";
import { cardStory, currentAt } from "../demo/history.js";
import { LENSES, baht, buildHunt, frameOf } from "../demo/hunt.js";

const props = defineProps({ sample: { type: Object, required: true } });

const cards = buildCards(props.sample);
const facts = buildFacts(props.sample);
const { shops, halls } = buildHunt(props.sample);
const frame = frameOf(shops, halls);
const toneOf = Object.fromEntries(shops.map((s) => [s.id, s.tones.lease]));

const calendar = leaseMonths(facts);
const first = calendar.months.find((m) => m.shops.length).shops[0];
const picked = shallowRef(first);
const last = calendar.months.at(-1);
const period = `${calendar.months[0].name} ${calendar.months[0].year} to ${last.name} ${calendar.months.findLast((m) => m.year).year}`;

const renewal = facts.get(cards.find((c) => c.type === "renew" && !facts.get(c.shop).kiosk).shop);

const job = cards[0];
const moves = shallowRef([]);
const column = computed(() => Object.entries(layOut(cards, moves.value)).find(([, list]) => list.includes(job))[0]);
const story = computed(() => cardStory(job, cards, moves.value));
function act() {
  moves.value = column.value === "done" ? [] : [...moves.value, { id: job.id, to: ACTIONS[column.value][1], at: Date.now() }];
}

const lens = shallowRef(LENSES[0]);
</script>

<template>
  <section class="tools" aria-labelledby="tools-title">
    <header>
      <h2 id="tools-title">Small tools, all on the same floor.</h2>
      <p>Each one works here, on the sample mall. Try them.</p>
    </header>

    <div class="grid">
      <article class="tile lease">
        <h3>See which leases end next</h3>
        <p>Every shop sits in the month its lease ends.</p>
        <p class="span" aria-hidden="true">{{ period }}</p>
        <ol class="months">
          <li v-for="m in calendar.months" :key="m.id">
            <span>{{ m.name }}<small v-if="m.year">{{ m.year }}</small></span>
            <button v-for="s in m.shops" :key="s.id" type="button" :class="toneOf[s.id]" :aria-pressed="picked === s" @click="picked = s">{{ s.code }}</button>
          </li>
        </ol>
        <p class="read" aria-live="polite"><b>{{ picked.code }} {{ picked.name }}</b> pays {{ baht(picked.rent) }} a month until {{ picked.ends }}. {{ calendar.later }} more leases end later.</p>
      </article>

      <article class="tile rent">
        <h3>Try a rent before you offer it</h3>
        <p>{{ renewal.code }} {{ renewal.name }} is up for renewal.</p>
        <ShopDesk named :shop="renewal" />
      </article>

      <article class="tile past">
        <h3>Know how a job got here</h3>
        <p>{{ job.title }}.</p>
        <StoryLine :events="story" :current="currentAt(story, null)" :next="column === 'done' ? null : job.next" />
        <button type="button" class="act" @click="act">{{ column === "done" ? "Start over" : ACTIONS[column][0] }}</button>
      </article>

      <article class="tile colour">
        <h3>Colour the plan by what you need to know</h3>
        <div class="lens" role="group" aria-label="Colour the plan by">
          <button v-for="l in LENSES" :key="l.id" type="button" :aria-pressed="lens === l" @click="lens = l">{{ l.name }}</button>
        </div>
        <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="frame" :lens="lens.id" :live="false" brief />
        <ul>
          <li v-for="k in lens.key" :key="k.name"><i :class="k.tone" />{{ k.name }}</li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
.tools { --ink: #17172b; --blue: #2b4dff; max-width: 1280px; box-sizing: border-box; margin: 0 auto; padding: 110px 32px 40px; color: var(--ink); }
h2, h3, p, ol, ul { margin: 0; padding: 0; list-style: none; }
button { border: 0; font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }
h2 { max-width: 12em; font-size: clamp(36px, 4.6vw, 64px); line-height: 1; font-weight: 600; letter-spacing: -0.042em; text-wrap: balance; color: #0b0b0f; }
header p { margin-top: 18px; font-size: 19px; line-height: 1.45; color: #45455a; }
.grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; margin-top: 44px; }
.tile { display: flex; flex-direction: column; box-sizing: border-box; min-width: 0; padding: 26px; border-radius: 26px; background: #f3f2fa; }
.lease, .colour { grid-column: span 7; }
.rent, .past { grid-column: span 5; }
.past { order: 3; }
.colour { order: 2; }
.rent { background: #fff3d6; }
.past { background: #e6f6ee; }
h3 { font-size: 23px; line-height: 1.15; font-weight: 620; letter-spacing: -0.028em; text-wrap: balance; }
.tile > p { margin-top: 6px; font-size: 15px; line-height: 1.45; color: #45455a; }

.span { display: none; }
.months { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 4px; margin: 24px 0 18px; }
.months li { display: flex; flex-direction: column-reverse; justify-content: flex-start; gap: 5px; min-height: 136px; padding: 5px 4px; border-radius: 11px; background: #fff; }
.months span { height: 32px; font-size: 12px; line-height: 1.25; font-weight: 600; text-align: center; color: #55556c; }
.months small { display: block; font-size: 11px; font-weight: 500; }
.months button { min-height: 34px; padding: 0; border-radius: 8px; box-shadow: inset 0 0 0 1.5px var(--ink); font-size: 12px; font-weight: 700; letter-spacing: -0.02em; transition: transform 160ms ease; }
.months button:hover { transform: translateY(-2px); }
.months button[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--blue); }
.tile > .read { margin-top: auto; }
.read b { font-weight: 650; color: var(--ink); }

.rent :deep(.desk) { margin-top: auto; padding-top: 24px; gap: 18px; }
.rent :deep(dd) { font-size: 19px; }
.past :deep(.story) { margin: 22px 0 14px; }
.act { align-self: flex-start; min-height: 44px; margin-top: auto; padding: 0 20px; border-radius: 13px; background: var(--blue); color: #fff; font-size: 15px; font-weight: 600; }
.act:hover { background: #1c3ce6; }

.lens { display: flex; flex-wrap: wrap; gap: 4px; margin: 14px 0 16px -4px; }
.lens button { min-height: 40px; padding: 0 14px; border-radius: 11px; background: none; font-size: 14px; font-weight: 600; }
.lens button:hover { background: #e6e4f3; }
.lens button[aria-pressed="true"] { background: var(--ink); color: #fff; }
.colour :deep(.shop-plan) { display: block; width: 100%; border-radius: 14px; }
.colour ul { display: flex; flex-wrap: wrap; gap: 5px 16px; margin-top: 14px; font-size: 13px; font-weight: 500; }
.colour li { display: flex; align-items: center; gap: 6px; }
.colour i { width: 13px; height: 13px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.soon { background: #ff8a9f; } .mid { background: #ffd65c; } .late { background: #a8e6cb; } .empty { background: #fff; }
.food { background: #ff9a7a; } .style { background: #ff9fd6; } .care { background: #6fdcae; } .family { background: #ffd65c; }
.step1 { background: #d8cfff; } .step2 { background: #b3a4ff; } .step3 { background: #8b78ff; }

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .tile { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 45%; }
  }
}
@keyframes rise { from { opacity: 0.2; transform: translateY(44px); } }
@media (max-width: 1180px) and (min-width: 981px) { .months { grid-template-columns: repeat(6, minmax(0, 1fr)); } .months li { min-height: 118px; } .rent :deep(dd) { font-size: 16px; } .rent :deep(.desk) { margin-block: auto; } }
@media (max-width: 980px) { .lease, .colour, .rent, .past { grid-column: 1 / -1; } }
@media (max-width: 700px) {
  .tools { padding: var(--phone-above) var(--phone-gutter) 0; }
  h2 { font: var(--phone-head); letter-spacing: -0.03em; }
  header p { margin-top: 12px; font-size: 17px; }
  .grid { gap: 24px; margin-top: 32px; }
  .tile { padding: 28px 20px; border-radius: 24px; }
  h3 { font-size: 20px; line-height: 1.25; letter-spacing: -0.02em; }
  .lens { margin: 20px 0; }
  .colour ul { gap: 8px 16px; margin-top: 18px; }
  .tile > .span { position: relative; display: block; margin-top: 28px; padding: 13px 12px 9px; border-radius: 14px 14px 0 0; background: var(--ink); color: #fff; font-size: 14px; line-height: 1.3; font-weight: 650; text-align: center; }
  .span::before, .span::after { content: ""; position: absolute; top: -7px; width: 7px; height: 15px; border-radius: 4px; background: #a9a6c6; box-shadow: 0 0 0 2px #f3f2fa; }
  .span::before { left: 24%; }
  .span::after { right: 24%; }
  .months { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; margin: 0 0 18px; padding: 1px; overflow: hidden; border-radius: 0 0 14px 14px; background: #d9d7e6; }
  .months li { flex-flow: row wrap; place-content: flex-start center; gap: 4px 2px; min-height: 62px; padding: 5px 1px 6px; border-radius: 0; }
  .months span { flex: 0 0 100%; box-sizing: border-box; height: auto; padding-left: 5px; font-size: 12px; text-align: left; }
  .months small { display: inline; margin-left: 3px; }
  .months button { position: relative; width: calc(50% - 1px); max-width: 34px; min-height: 0; aspect-ratio: 1; border-radius: 50%; font-size: 10.5px; letter-spacing: -0.03em; }
  .months button::after { content: ""; position: absolute; inset: -6px -1px; }
  .months button:focus-visible { outline-offset: -3px; }
  .months button[aria-pressed="true"] { box-shadow: inset 0 0 0 2.5px var(--blue); }
  .lens button { min-height: 44px; }
  .rent :deep(dd) { font-size: 16px; }
  .rent :deep(dl) { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .rent :deep(dl div) { display: flex; align-items: baseline; justify-content: space-between; }
  .rent :deep(dt) { font-size: 15px; }
}
@media (prefers-reduced-motion: reduce) { .months button { transition: none; } }
</style>
