<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import StatusGlyph from "../StatusGlyph.vue";
import { ago } from "../../demo/history.js";

const props = defineProps({
  events: { type: Array, required: true },
  /** Index of the event the board shows. */
  current: { type: Number, required: true },
  /** What a person does next, shown as a step that has not happened yet. */
  next: { type: String, default: null },
  /** Codes and tones of the cards, for a story about more than one shop. */
  codes: { type: Object, default: null },
  /** False until something has moved, because then there is no other moment to look at. */
  live: { type: Boolean, default: false },
});
defineEmits(["pick"]);

/** A longer story folds its oldest steps. */
const ROOM = 7;
const box = ref(null);
const open = ref(false);
const now = ref(Date.now());

const from = computed(() => {
  const { length } = props.events;
  return open.value || length <= ROOM ? 0 : Math.min(length - ROOM + 1, props.current);
});
const shown = computed(() => props.events.slice(from.value).map((e, i) => ({ ...e, index: from.value + i })));
const detail = (e) => [e.by, e.when ? ago(e.when, now.value) : e.source].join(" · ");

async function unfold() {
  open.value = true;
  await nextTick();
  (box.value.querySelector("button") ?? box.value).focus({ preventScroll: true });
}
watch(() => props.events.length, () => { now.value = Date.now(); });

let clock;
onMounted(() => {
  clock = setInterval(() => { now.value = Date.now(); }, 20_000);
});
onBeforeUnmount(() => clearInterval(clock));
</script>

<template>
  <ol ref="box" class="story" tabindex="-1" aria-label="History, oldest first">
    <li v-if="from" key="earlier" class="step">
      <button type="button" class="hit" @click="unfold">
        <span class="mark"><i class="more" /></span>
        <strong>+{{ from }} earlier</strong><small>Show all</small>
      </button>
    </li>
    <li v-for="(e, i) in shown" :key="e.id" class="step" :class="{ here: e.index === current, later: e.index > current }" :style="{ '--i': i }">
      <component
        :is="live && e.step !== null ? 'button' : 'div'"
        class="hit"
        :type="live && e.step !== null ? 'button' : undefined"
        :aria-current="e.index === current ? 'step' : undefined"
        @click="live && e.step !== null && $emit('pick', e)"
      >
        <span class="mark"><i v-if="e.kind === 'scan'" class="found" /><svg v-else viewBox="-37 -37 74 74" aria-hidden="true"><StatusGlyph :status="e.kind" /></svg></span>
        <strong><b v-if="codes && e.card" :class="codes[e.card].tone">{{ codes[e.card].code }}</b>{{ e.title }}</strong>
        <small>{{ detail(e) }}</small>
      </component>
    </li>
    <li v-if="next" key="next" class="step next">
      <div class="hit"><span class="mark"><i /></span><strong>Next step</strong><small>{{ next }}</small></div>
    </li>
  </ol>
</template>

<style scoped>
.story { display: grid; margin: 0; padding: 4px 0; list-style: none; outline: none; }
.step { position: relative; min-width: 0; animation: arrive 420ms cubic-bezier(0.25, 0.9, 0.3, 1) backwards; }
.step:not(:last-child)::after { content: ""; position: absolute; left: 13px; top: 32px; bottom: 0; width: 4px; border-radius: 4px; background: #2b4dff; transform-origin: top; transition: background 200ms ease; animation: grow 420ms ease-out; }
.step:has(+ .later)::after { background: #d5d3e4; }
.step:has(+ .next)::after { background: repeating-linear-gradient(#a9a7be 0 5px, transparent 5px 9px); }
@keyframes arrive { from { opacity: 0; transform: translateY(-14px); } }
@keyframes grow { from { transform: scaleY(0); } }

.hit { display: grid; grid-template-columns: 30px 1fr; column-gap: 12px; box-sizing: border-box; width: 100%; min-height: 52px; padding: 0 0 8px; border: 0; border-radius: 10px; background: none; color: #17172b; font: inherit; text-align: left; }
button.hit { cursor: pointer; }
@media (hover: hover) { button.hit:hover strong { color: #2340d8; } }
button.hit:focus-visible { outline: 3px solid #2b4dff; outline-offset: 1px; }
.mark { position: relative; display: grid; grid-row: 1 / 3; place-items: center; width: 30px; height: 30px; border-radius: 50%; transition: box-shadow 200ms ease; }
.mark svg { width: 30px; height: 30px; }
.mark i { box-sizing: border-box; width: 18px; height: 18px; border: 2px solid #17172b; border-radius: 50%; background: #b3a4ff; }
.mark .more { background: #fff; box-shadow: 4px 0 0 -1px #fff, 4px 0 0 1px #17172b; }
.next .mark i { border-style: dashed; border-color: #77758f; background: #fff; }
.step.here .mark { box-shadow: 0 0 0 4px #c9d2ff; }
.later .mark, .later svg { opacity: 0.45; }
.later strong, .later small { color: #6c6a80; }
strong { display: block; font-size: 14px; line-height: 1.25; font-weight: 650; }
strong b { display: inline-block; margin-right: 6px; padding: 0 5px; border-radius: 5px; box-shadow: inset 0 0 0 1.5px #17172b; font-size: 12px; line-height: 17px; font-weight: 700; color: #17172b; }
small { display: block; font-size: 13px; line-height: 1.35; color: #55556c; }
.soon { background: #ff8a9f; } .mid { background: #ffd65c; } .late { background: #a8e6cb; } .empty { background: #fff; }
.food { background: #ff9a7a; } .style { background: #ff9fd6; } .care { background: #6fdcae; } .family { background: #ffd65c; }
.step1 { background: #d8cfff; } .step2 { background: #b3a4ff; } .step3 { background: #8b78ff; }

@media (prefers-reduced-motion: reduce) { .step, .step:not(:last-child)::after { animation: none; } .mark { transition: none; } }
</style>
