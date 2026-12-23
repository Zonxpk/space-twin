<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import CardDetail from "./CardDetail.vue";
import ShopPlan from "../ShopPlan.vue";
import StatusGlyph from "../StatusGlyph.vue";
import { COLUMNS, DOING_LIMIT, TYPES, buildCards, layOut, pinsFor } from "../../demo/board.js";
import { LENSES, buildHunt } from "../../demo/hunt.js";

const props = defineProps({
  sample: { type: Object, required: true },
  metres: { type: Number, required: true },
  decisions: { type: Object, required: true },
});
const moves = defineModel("moves", { type: Array, required: true });

const lens = LENSES.find((l) => l.id === "lease");
const { shops, halls } = buildHunt(props.sample, props.metres);
const shopById = new Map(shops.map((s) => [s.id, s]));
const xs = [...shops.map((s) => s.polygon), ...halls].flat().map((p) => p[0]);
const ys = [...shops.map((s) => s.polygon), ...halls].flat().map((p) => p[1]);
const frame = [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) - Math.min(...xs) + 40, Math.max(...ys) - Math.min(...ys) + 40];

const cards = computed(() => buildCards(props.sample, { metres: props.metres, decisions: props.decisions }));
const board = computed(() => layOut(cards.value, moves.value));
const columnOf = computed(() => Object.fromEntries(COLUMNS.flatMap((c) => board.value[c.id].map((card) => [card.id, c.id]))));

const opened = ref(cards.value[0]?.id ?? null);
const bareShop = ref(null);
const menu = ref(null);
const tab = ref("check");
const narrow = ref(false);
const drag = ref(null);
const said = ref("");
const root = ref(null);
const title = ref(null);

const card = computed(() => cards.value.find((c) => c.id === opened.value) ?? null);
const shopId = computed(() => (bareShop.value ? bareShop.value.id : (card.value?.shop ?? null)));
const pins = computed(() => pinsFor(board.value).map((p) => ({ ...p, chosen: p.id === opened.value })));
const nameOf = (id) => COLUMNS.find((c) => c.id === id).name;
const tone = (c) => shopById.get(c.shop)?.tones[lens.id] ?? "empty";
const factOf = (c) => (c.due ? `Lease ends ${c.due}` : c.type === "fill" ? `Asking ${c.value} a month` : c.money ? `Possibly ${c.value} a month` : c.value);
const find = (selector) => root.value.querySelector(selector);
const cardEl = (id) => find(`[data-card="${CSS.escape(id)}"]`);
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function open(id) {
  bareShop.value = null;
  opened.value = narrow.value && opened.value === id ? null : id;
}
function openPin(id) {
  bareShop.value = null;
  opened.value = id;
  tab.value = columnOf.value[id];
  nextTick(() => cardEl(id)?.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" }));
}
function pickShop(shop) {
  const mine = COLUMNS.flatMap((c) => board.value[c.id]).filter((c) => c.shop === shop.id);
  if (mine.length) return openPin(mine[0].id);
  opened.value = null;
  bareShop.value = shop;
}

/** Slides every card from where it was to where it is now, across columns. */
async function change(next, focusId) {
  const before = new Map([...root.value.querySelectorAll("[data-card]")].map((el) => [el.dataset.card, el.getBoundingClientRect()]));
  drag.value = null;
  menu.value = null;
  moves.value = next;
  await nextTick();
  if (!still()) {
    for (const el of root.value.querySelectorAll("[data-card]")) {
      const from = before.get(el.dataset.card);
      const to = el.getBoundingClientRect();
      if (!from?.width || !to.width) continue;
      const [dx, dy] = [from.left - to.left, from.top - to.top];
      if (!dx && !dy) continue;
      const travels = el.dataset.card === focusId;
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)`, zIndex: travels ? 3 : 1 }, { transform: "none", zIndex: travels ? 3 : 1 }],
        { duration: travels ? 460 : 320, easing: "cubic-bezier(0.25, 0.9, 0.3, 1)" },
      );
    }
  }
}
async function move(id, to, before) {
  const from = columnOf.value[id];
  if (from === to && before === undefined) return;
  const { code } = cards.value.find((c) => c.id === id);
  bareShop.value = null;
  opened.value = id;
  await change([...moves.value, { id, to, before }], id);
  said.value = from === to ? `${code} moved within ${nameOf(to)}` : `${code} moved to ${nameOf(to)}`;
  const el = cardEl(id)?.querySelector(".open");
  (el?.offsetParent ? el : find(`[data-tab="${to}"]`))?.focus({ preventScroll: true });
}
async function undo() {
  const { id } = moves.value.at(-1);
  await change(moves.value.slice(0, -1), id);
  said.value = `Undone. ${cards.value.find((c) => c.id === id)?.code ?? "The card"} is back.`;
  if (!moves.value.length) title.value.focus({ preventScroll: true });
}
async function reset() {
  await change([]);
  said.value = "The board is back to the start";
  title.value.focus({ preventScroll: true });
}

function onKey(event, id) {
  const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const down = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!side && !down) return;
  event.preventDefault();
  const at = COLUMNS.findIndex((c) => c.id === columnOf.value[id]);
  if (side && event.shiftKey) {
    const to = COLUMNS[at + side];
    if (to) move(id, to.id);
    return;
  }
  const list = board.value[COLUMNS[at].id];
  const row = list.findIndex((c) => c.id === id);
  let target = down ? list[row + down] : null;
  for (let i = at + side; side && !target && COLUMNS[i]; i += side) {
    const other = board.value[COLUMNS[i].id];
    target = other[Math.min(row, other.length - 1)];
  }
  if (target) cardEl(target.id).querySelector(".open").focus();
}

let press = null;
let swallowClick = false;
/** The browser may send a click right after a drop. That one must not open the card. */
function skipClick() {
  swallowClick = true;
  setTimeout(() => { swallowClick = false; });
}
function onDown(event, id) {
  swallowClick = false;
  if (event.pointerType === "touch" || event.button !== 0 || event.target.closest(".menu, .move, .detail")) return;
  press = { id, x: event.clientX, y: event.clientY };
}
function onMove(event) {
  if (!press) return;
  const [x, y] = [event.clientX - press.x, event.clientY - press.y];
  if (!drag.value && Math.hypot(x, y) < 6) return;
  event.preventDefault();
  const list = document.elementsFromPoint(event.clientX, event.clientY).find((el) => el.closest("[data-column]"))?.closest("[data-column]");
  let before = null;
  if (list) {
    const below = [...list.querySelectorAll("[data-card]")].find((el) => {
      const box = el.getBoundingClientRect();
      return el.dataset.card !== press.id && event.clientY < box.top + box.height / 2;
    });
    before = below?.dataset.card ?? null;
  }
  drag.value = { id: press.id, x, y, to: list?.dataset.column ?? null, before };
}
function onUp() {
  const dropped = drag.value;
  press = null;
  if (!dropped) return;
  skipClick();
  if (!dropped.to) return change(moves.value);
  const list = board.value[dropped.to].filter((c) => c.id !== dropped.id);
  const at = board.value[dropped.to].findIndex((c) => c.id === dropped.id);
  const slot = dropped.before === null ? list.length : list.findIndex((c) => c.id === dropped.before);
  if (at === slot) return change(moves.value);
  move(dropped.id, dropped.to, dropped.before);
}
function onEscape(event) {
  if (event.key !== "Escape") return;
  if (drag.value) {
    press = null;
    change(moves.value);
  } else if (menu.value) {
    const id = menu.value;
    menu.value = null;
    nextTick(() => cardEl(id)?.querySelector(".move").focus());
  }
}
const cancel = () => { press = null; if (drag.value) change(moves.value); };
const outside = (event) => { if (!event.target.closest(".menu, .move")) menu.value = null; };
const clicked = (id) => { if (!swallowClick) open(id); swallowClick = false; };

async function toggleMenu(id) {
  menu.value = menu.value === id ? null : id;
  await nextTick();
  find(".menu button")?.focus();
}

const listeners = { pointermove: onMove, pointerup: onUp, pointercancel: cancel, pointerdown: outside, keydown: onEscape };
let media;
const resize = () => { narrow.value = media.matches; };
onMounted(() => {
  media = window.matchMedia("(max-width: 980px)");
  media.addEventListener("change", resize);
  resize();
  if (narrow.value) opened.value = null;
  for (const [name, fn] of Object.entries(listeners)) window.addEventListener(name, fn);
});
onBeforeUnmount(() => {
  media.removeEventListener("change", resize);
  for (const [name, fn] of Object.entries(listeners)) window.removeEventListener(name, fn);
});

defineExpose({ focus: (options) => title.value.focus(options) });
</script>

<template>
  <div ref="root" class="leasing" :class="{ dragging: drag }">
    <div class="plan-side">
      <div class="plan-card">
        <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="frame" :lens="lens.id" :selected="shopId" :pins="pins" @pick="pickShop" @pin="openPin($event.id)">
          <polygon v-if="shopId" class="ring" :points="shopById.get(shopId).polygon.map((p) => p.join(',')).join(' ')" />
        </ShopPlan>
      </div>
      <ul class="key" aria-label="Lease left">
        <li v-for="k in lens.key" :key="k.name"><i :class="k.tone" />{{ k.name }}</li>
      </ul>
      <section v-if="!narrow && (card || bareShop)" class="about-card" aria-label="Selected work">
        <Transition name="swap" mode="out-in">
          <div :key="card?.id ?? bareShop.id">
            <h3>{{ card?.title ?? bareShop.card.title }}</h3>
            <p class="who">{{ card ? `${card.who} · ${nameOf(columnOf[card.id])}` : "No open work on this shop" }}</p>
            <CardDetail :card="card ?? bareShop.card" :column="card ? columnOf[card.id] : null" @move="move(card.id, $event)" />
          </div>
        </Transition>
      </section>
    </div>

    <div class="board-side">
      <header>
        <div>
          <h2 ref="title" tabindex="-1">Leasing board</h2>
          <p>Every card is a pin on the plan. Move one and its pin changes.</p>
        </div>
        <div class="tools">
          <button type="button" :disabled="!moves.length" @click="undo">Undo</button>
          <button type="button" :disabled="!moves.length" @click="reset">Reset</button>
        </div>
      </header>
      <p class="said" role="status">{{ said }}</p>

      <div class="tabs" role="group" aria-label="Show column">
        <button v-for="c in COLUMNS" :key="c.id" type="button" :data-tab="c.id" :aria-pressed="tab === c.id" @click="tab = c.id">
          {{ c.short ?? c.name }}<span>{{ board[c.id].length }}</span>
        </button>
      </div>

      <div class="columns">
        <section
          v-for="c in COLUMNS"
          :key="c.id"
          class="column"
          :class="{ here: tab === c.id, over: drag?.to === c.id }"
          :data-column="c.id"
          :aria-label="`${c.name}, ${board[c.id].length} cards`"
        >
          <h3>
            <svg viewBox="-35 -35 70 70" aria-hidden="true"><StatusGlyph :status="c.id" /></svg>
            {{ c.name }}<span>{{ board[c.id].length }}</span>
          </h3>
          <p v-if="c.id === 'doing' && board.doing.length > DOING_LIMIT" class="limit" role="status">
            More than {{ DOING_LIMIT }} at once. Finish one before you start another.
          </p>
          <ul>
            <li
              v-for="item in board[c.id]"
              :key="item.id"
              class="card"
              :class="{ chosen: item.id === opened, held: drag?.id === item.id, 'drop-here': drag?.to === c.id && drag.before === item.id }"
              :data-card="item.id"
              :style="drag?.id === item.id ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(2deg)` } : undefined"
              @pointerdown="onDown($event, item.id)"
            >
              <button
                type="button"
                class="open"
                :aria-expanded="narrow ? item.id === opened : undefined"
                :aria-pressed="narrow ? undefined : item.id === opened"
                aria-describedby="board-keys"
                @click="clicked(item.id)"
                @keydown="onKey($event, item.id)"
              >
                <span class="top"><b :class="tone(item)">{{ item.code }}</b><small>{{ TYPES[item.type] }}</small></span>
                <span class="title">{{ item.title }}</span>
                <span class="fact">{{ factOf(item) }}</span>
              </button>
              <CardDetail v-if="narrow && item.id === opened" :card="item" :column="c.id" @move="move(item.id, $event)" />
              <button type="button" class="move" :aria-expanded="menu === item.id" :aria-label="`Move ${item.code}, ${TYPES[item.type]}, to`" @click="toggleMenu(item.id)">Move to</button>
              <div v-if="menu === item.id" class="menu" role="group" :aria-label="`Move ${item.code} to`">
                <button v-for="to in COLUMNS.filter((x) => x.id !== c.id)" :key="to.id" type="button" @click="move(item.id, to.id)">{{ to.name }}</button>
              </div>
            </li>
          </ul>
          <p v-if="!board[c.id].length" class="none">Nothing here yet</p>
        </section>
      </div>
      <p id="board-keys" class="keys">
        <span>Drag a card, or use its Move to button. On a keyboard, press Shift with the left or right arrow.</span>
        The starting columns for renewals and empty shops are made up, like the mall. Your moves stay in this browser tab.
      </p>
    </div>
  </div>
</template>

<style scoped>
.leasing { --ink: #17172b; --blue: #2b4dff; display: grid; grid-template-columns: minmax(0, 0.62fr) minmax(0, 1fr); gap: 28px; align-items: start; color: var(--ink); }
.leasing.dragging { cursor: grabbing; user-select: none; }
h2, h3, p, ul { margin: 0; padding: 0; list-style: none; }
button { border: 0; font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }

.plan-side { position: sticky; top: 18px; display: flex; flex-direction: column; gap: 14px; min-width: 0; max-height: calc(100dvh - 36px); }
.plan-card, .key { flex: none; }
.plan-card { overflow: hidden; border-radius: 14px; background: #f1f1f2; box-shadow: 0 24px 50px -24px rgba(50, 28, 110, 0.5), 0 2px 8px rgba(50, 28, 110, 0.12); }
.ring { fill: none; stroke: var(--blue); stroke-width: 14; pointer-events: none; }
.key { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 13px; font-weight: 500; }
.key li { display: flex; align-items: center; gap: 6px; }
.key i { width: 12px; height: 12px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.soon { background: #ff8a9f; } .mid { background: #ffd65c; } .late { background: #a8e6cb; } .empty { background: #fff; }
.about-card { min-height: 0; overflow-y: auto; padding: 20px; border-radius: 20px; background: #fff; box-shadow: 0 1px 2px rgba(50, 28, 110, 0.12), 0 14px 30px -20px rgba(50, 28, 110, 0.4); }
.about-card h3 { font-size: 20px; line-height: 1.2; font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
.who { margin: 4px 0 12px; font-size: 14px; color: #55556c; }
.swap-enter-active, .swap-leave-active { transition: opacity 140ms ease, transform 220ms cubic-bezier(0.3, 0.9, 0.3, 1); }
.swap-enter-from { opacity: 0; transform: translateY(8px); }
.swap-leave-to { opacity: 0; }

.board-side { min-width: 0; }
header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
h2 { font-size: 27px; line-height: 1.16; font-weight: 600; letter-spacing: -0.022em; }
h2:focus { outline: none; }
header p { margin-top: 4px; color: #4c4c52; }
.tools { display: flex; gap: 6px; }
.tools button { min-height: 40px; padding: 0 16px; border-radius: 12px; background: #fff; box-shadow: inset 0 0 0 1px rgba(23, 23, 43, 0.16); font-size: 14px; font-weight: 600; }
.tools button:hover:enabled { background: #ecebf6; }
.tools button:disabled { color: #73737f; background: none; cursor: default; }
.said { min-height: 21px; margin: 6px 0 10px; font-size: 14px; font-weight: 600; }
.tabs { display: none; }

.columns { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.column { padding: 10px; border-radius: 18px; background: #e9e8f1; transition: background 160ms ease; }
.column.over { background: #dcd9f5; }
.column h3 { display: flex; align-items: center; gap: 7px; min-height: 34px; padding: 0 2px 8px; font-size: 14px; line-height: 1.2; font-weight: 650; }
.column h3 svg { flex: none; width: 22px; height: 22px; }
.column h3 span { margin-left: auto; font-weight: 500; color: #55556c; font-variant-numeric: tabular-nums; }
.column ul { display: grid; gap: 8px; min-height: 40px; }
.limit { margin-bottom: 8px; padding: 9px 11px; border-radius: 11px; background: #fff0c2; color: #5a3d00; font-size: 13px; line-height: 1.4; }
.none { padding: 0 2px 10px; font-size: 13px; color: #5f5f73; }

.card { position: relative; border-radius: 13px; background: #fff; box-shadow: 0 1px 2px rgba(50, 28, 110, 0.16); touch-action: manipulation; transition: box-shadow 160ms ease; }
.card:hover { box-shadow: 0 8px 18px -10px rgba(50, 28, 110, 0.5), 0 1px 2px rgba(50, 28, 110, 0.16); }
.card.chosen { box-shadow: 0 0 0 2.5px var(--blue); }
.card.held { z-index: 5; pointer-events: none; box-shadow: 0 22px 40px -14px rgba(50, 28, 110, 0.6), 0 0 0 2.5px var(--blue); }
.card.drop-here::before { content: ""; position: absolute; left: 2px; right: 2px; top: -6px; height: 4px; border-radius: 4px; background: var(--blue); }
.open { display: grid; gap: 6px; width: 100%; padding: 11px 11px 4px; border-radius: 13px; background: none; text-align: left; }
.top { display: flex; align-items: center; gap: 8px; }
.top b { flex: none; padding: 2px 7px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px var(--ink); font-size: 13px; font-weight: 700; }
.top small { font-size: 13px; color: #55556c; }
.title { font-size: 14px; line-height: 1.3; font-weight: 600; text-wrap: pretty; }
.fact { font-size: 13px; line-height: 1.35; color: #45455f; font-variant-numeric: tabular-nums; }
.move { min-height: 32px; margin: 0 3px 4px; padding: 0 8px; border-radius: 9px; background: none; font-size: 13px; font-weight: 600; color: #2340d8; }
.move:hover { background: #eef0ff; }
.menu { position: absolute; z-index: 6; left: 6px; right: 6px; top: calc(100% - 6px); display: grid; padding: 5px; border-radius: 13px; background: #fff; box-shadow: 0 18px 40px -12px rgba(50, 28, 110, 0.55), 0 0 0 1px rgba(23, 23, 43, 0.1); }
.menu button { min-height: 40px; padding: 0 11px; border-radius: 9px; background: none; font-size: 14px; font-weight: 500; text-align: left; }
.menu button:hover { background: #eef0ff; }
.card :deep(.detail) { padding: 6px 12px 10px; }
.keys { margin-top: 14px; font-size: 13px; line-height: 1.5; color: #55556c; }

@media (max-width: 980px) {
  .leasing { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .plan-side { z-index: 4; top: 0; max-height: none; gap: 8px; margin: 0 -16px; padding: 8px 8px 10px; background: var(--soft, #f5f5f7); }
  .plan-card { max-width: min(620px, 78svh); width: 100%; margin: 0 auto; }
  .key { justify-content: center; gap: 2px 12px; font-size: 12px; }
  .key li:last-child { display: none; }
  .card { scroll-margin: 300px 0 12px; }
  .said { margin: 4px 0 8px; }
  .tools button { min-height: 44px; }
  .tabs { display: flex; gap: 3px; margin-bottom: 10px; padding: 3px; border-radius: 14px; background: #e4e3ee; }
  .tabs button { flex: 1; min-height: 44px; padding: 0 4px; border-radius: 11px; background: none; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .tabs button span { margin-left: 5px; font-weight: 500; color: #55556c; }
  .tabs button[aria-pressed="true"] { background: #fff; box-shadow: 0 1px 4px rgba(40, 20, 100, 0.25); }
  .columns { grid-template-columns: minmax(0, 1fr); }
  .column { display: none; padding: 0; background: none; }
  .column.here { display: block; }
  .column h3 { display: none; }
  .open { padding: 14px 14px 4px; }
  .title { font-size: 16px; }
  .move { min-height: 44px; padding: 0 11px; font-size: 14px; }
  .menu { position: static; margin: 0 8px 8px; padding: 0; gap: 6px; box-shadow: none; animation: none; }
  .menu button { min-height: 46px; background: #eef0ff; font-weight: 600; }
  .keys span { display: none; }
}
@media (max-width: 980px) and (max-height: 480px) { .plan-side { position: static; } .card { scroll-margin: 12px; } }
@media (prefers-reduced-motion: reduce) {
  .swap-enter-active, .swap-leave-active, .card, .column { transition: none; }
}
</style>
