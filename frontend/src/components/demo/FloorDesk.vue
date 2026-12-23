<script setup>
import { LENSES, baht } from "../../demo/hunt.js";

defineProps({ facts: { type: Object, required: true } });
/** The kind of work the board shows, or null for all of it. */
const kind = defineModel("kind", { type: String, default: null });
const lens = defineModel("lens", { type: String, required: true });
const NOTES = { billing: "in doubt", renew: "ending", fill: "to let" };
</script>

<template>
  <div class="desk">
    <p class="sum"><span><b>{{ baht(facts.rent) }}</b> rent a month</span><span><b>{{ facts.letShare }}%</b> of the area is let</span></p>
    <div class="kinds" role="group" aria-label="Show one kind of work">
      <button v-for="k in facts.kinds" :key="k.id" type="button" :data-kind="k.id" :aria-pressed="kind === k.id" @click="kind = kind === k.id ? null : k.id">
        <span>{{ k.name }}<b>{{ k.count }}</b></span>
        <strong>{{ baht(k.money) }}</strong>
        <small>a month {{ NOTES[k.id] }}</small>
      </button>
    </div>
    <div class="lens" role="group" aria-labelledby="lens-name">
      <span id="lens-name">Colour by</span>
      <button v-for="l in LENSES" :key="l.id" type="button" :data-lens="l.id" :aria-pressed="lens === l.id" @click="lens = l.id">{{ l.name }}</button>
    </div>
  </div>
</template>

<style scoped>
.desk { display: grid; gap: 11px; color: #17172b; }
p { margin: 0; }
button { border: 0; font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid #2b4dff; outline-offset: 2px; }
.sum { display: flex; flex-wrap: wrap; gap: 2px 18px; font-size: 14px; color: #55556c; }
.sum b { font-weight: 650; color: #17172b; font-variant-numeric: tabular-nums; }
.kinds { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.kinds button { display: grid; align-content: start; gap: 1px; padding: 8px 11px; border-radius: 12px; background: #f3f2fa; text-align: left; transition: background 160ms ease, box-shadow 160ms ease; }
.kinds button:hover { background: #e9e8f5; }
.kinds button[aria-pressed="true"] { background: #eef0ff; box-shadow: 0 0 0 2.5px #2b4dff; }
.kinds span { display: flex; justify-content: space-between; gap: 6px; font-size: 13px; font-weight: 600; }
.kinds span b { font-weight: 500; color: #55556c; }
.kinds strong { font-size: 16px; line-height: 1.3; font-weight: 650; font-variant-numeric: tabular-nums; }
.kinds small { font-size: 12px; line-height: 1.3; color: #55556c; }
.lens { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; font-size: 13px; }
.lens span { margin-right: 6px; color: #55556c; }
.lens button { min-height: 30px; padding: 0 11px; border-radius: 9px; background: none; font-weight: 600; white-space: nowrap; }
.lens button:hover { background: #f3f2fa; }
.lens button[aria-pressed="true"] { background: #17172b; color: #fff; }
@media (max-width: 980px) { .lens button { min-height: 44px; } }
@media (max-width: 480px) {
  .kinds { gap: 6px; }
  .kinds button { padding: 8px; }
  .kinds strong { font-size: 14px; }
  .lens span { flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) { .kinds button { transition: none; } }
</style>
