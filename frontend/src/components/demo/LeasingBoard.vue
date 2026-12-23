<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import CardDetail from "./CardDetail.vue";
import FloorDesk from "./FloorDesk.vue";
import ShopDesk from "./ShopDesk.vue";
import StoryLine from "./StoryLine.vue";
import ShopPlan from "../ShopPlan.vue";
import StatusGlyph from "../StatusGlyph.vue";
import { ACTIONS, COLUMNS, DOING_LIMIT, TYPES, buildCards, fold, layOut, pinsFor } from "../../demo/board.js";
import { buildFacts, floorFacts } from "../../demo/facts.js";
import { cardStory, currentAt, floorStory, quietStory } from "../../demo/history.js";
import { LENSES, baht, buildHunt } from "../../demo/hunt.js";

const props = defineProps({
  sample: { type: Object, required: true },
  metres: { type: Number, required: true },
  decisions: { type: Object, required: true },
});
const moves = defineModel("moves", { type: Array, required: true });

const lensId = ref("lease");
const lens = computed(() => LENSES.find((l) => l.id === lensId.value));
const facts = buildFacts(props.sample, props.metres);
const { shops, halls } = buildHunt(props.sample, props.metres);
const shopById = new Map(shops.map((s) => [s.id, s]));
const xs = [...shops.map((s) => s.polygon), ...halls].flat().map((p) => p[0]);
const ys = [...shops.map((s) => s.polygon), ...halls].flat().map((p) => p[1]);
const frame = [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) - Math.min(...xs) + 40, Math.max(...ys) - Math.min(...ys) + 40];

const cards = computed(() => buildCards(props.sample, { metres: props.metres, decisions: props.decisions }));
/** How many moves to show when looking back. Null means now, and only then can the board change. */
const back = ref(null);
const board = computed(() => layOut(cards.value, back.value === null ? moves.value : moves.value.slice(0, back.value)));
const columnOf = computed(() => Object.fromEntries(COLUMNS.flatMap((c) => board.value[c.id].map((card) => [card.id, c.id]))));

const opened = ref(null);
const unfolded = ref(new Set());
const bareShop = ref(null);
/** The only kind of work on show while nothing is picked. Null shows every kind. */
const kind = ref(null);
const menu = ref(null);
const tab = ref("check");
const narrow = ref(false);
const drag = ref(null);
const said = ref("");
const root = ref(null);
const title = ref(null);

const card = computed(() => cards.value.find((c) => c.id === opened.value) ?? null);
const shopId = computed(() => (bareShop.value ? bareShop.value.id : (card.value?.shop ?? null)));
const pins = computed(() => pinsFor(board.value).filter((p) => !focus.value?.type || cards.value.find((c) => c.id === p.id).type === focus.value.type).map((p) => ({ ...p, chosen: p.id === opened.value })));
const focus = computed(() => (card.value ? { shop: card.value.shop, card: card.value.id } : kind.value && !bareShop.value ? { type: kind.value } : null));
/** On a phone the open card carries its own shop, so only a shop without work takes this place. */
const deskShop = computed(() => facts.get(narrow.value ? bareShop.value?.id : shopId.value) ?? null);
const overview = computed(() => floorFacts(facts, board.value));
const columns = computed(() => COLUMNS.map((c) => ({ ...c, all: board.value[c.id], ...fold(board.value[c.id], focus.value, unfolded.value.has(c.id)) })));
const shownIn = (id) => columns.value.find((c) => c.id === id).shown;
const mine = (c) => c.shop !== null && c.shop === card.value?.shop;
const atStake = computed(() => baht(cards.value.filter((c) => columnOf.value[c.id] !== "done").reduce((sum, c) => sum + (c.money ?? 0), 0)));
const nameOf = (id) => COLUMNS.find((c) => c.id === id).name;
const tone = (c) => shopById.get(c.shop)?.tones[lensId.value] ?? "empty";
const codes = computed(() => Object.fromEntries(cards.value.map((c) => [c.id, { code: c.code, tone: tone(c) }])));
const floor = computed(() => floorStory(cards.value, moves.value, shops.length));
const story = computed(() => (card.value ? cardStory(card.value, cards.value, moves.value) : bareShop.value ? quietStory(bareShop.value) : floor.value));
const action = computed(() => (card.value && back.value === null ? ACTIONS[columnOf.value[card.value.id]] : null));
const about = computed(() => {
  const open = cards.value.length - board.value.done.length;
  if (!card.value && !bareShop.value) return { title: "What happened on this floor", facts: `${open} ${open === 1 ? "job" : "jobs"} open`, value: atStake.value, note: "a month in doubt" };
  const { title, rows, value, note } = card.value ?? bareShop.value.card;
  return { title, facts: rows.map((row) => row.join(" ")).join(" · "), value, note: value.startsWith("฿") ? note : "" };
});
const factOf = (c) => (c.due ? `Lease ends ${c.due}` : c.type === "fill" ? `Asking ${c.value} a month` : c.money ? `Possibly ${c.value} a month` : c.value);
const find = (selector) => root.value.querySelector(selector);
const cardEl = (id) => find(`[data-card="${CSS.escape(id)}"]`);
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function open(id) {
  focusOn(opened.value === id ? null : id);
}
function openPin(id) {
  tab.value = columnOf.value[id];
  return focusOn(id).then(() => {
    if (narrow.value) cardEl(id)?.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
  });
}
function pickShop(shop) {
  if (shopId.value === shop.id) return focusOn(null);
  const [first] = COLUMNS.flatMap((c) => board.value[c.id]).filter((c) => c.shop === shop.id);
  return first ? openPin(first.id) : focusOn(null, shop);
}
/** Picks a card, or a shop without work, or nothing. The other cards fold away or come back. */
function focusOn(id, shop = null) {
  return slide(() => {
    opened.value = id;
    bareShop.value = shop;
    unfolded.value = new Set();
  }, id);
}
function showKind(next) {
  return slide(() => {
    kind.value = next;
    unfolded.value = new Set();
    if (next) tab.value = COLUMNS.find((c) => board.value[c.id].some((item) => item.type === next))?.id ?? tab.value;
  });
}
async function wholeFloor() {
  await focusOn(null);
  title.value.focus({ preventScroll: true });
}
const unfold = async (id) => {
  const [first] = columns.value.find((c) => c.id === id).rest;
  await slide(() => { unfolded.value = new Set([...unfolded.value, id]); });
  cardEl(first.id)?.querySelector(".open").focus({ preventScroll: true });
};

const EASE = "cubic-bezier(0.25, 0.9, 0.3, 1)";
const boxes = (selector, key) => new Map([...root.value.querySelectorAll(selector)].map((el) => [el.dataset[key], { el, box: el.getBoundingClientRect() }]).filter(([, { box }]) => box.width));
/** Shows the plan and the board as they were after a step of the history. The newest step is now. */
async function lookAt({ step, card: id, title: name }) {
  const past = step >= moves.value.length ? null : step;
  const lead = id ?? opened.value;
  await slide(() => {
    back.value = past;
    menu.value = null;
    unfolded.value = new Set();
    if (id) {
      opened.value = id;
      bareShop.value = null;
    }
  }, lead);
  if (lead) tab.value = columnOf.value[lead];
  said.value = past === null ? "" : `Looking back: ${name}`;
  await nextTick();
  find('.story [aria-current="step"]')?.focus({ preventScroll: true });
}
const toNow = () => lookAt({ step: moves.value.length });

/** Applies a change, then slides every card from where it was to where it is. Cards that fold away fly into their “+n”, and come back out of it. */
async function slide(apply, leadId) {
  const [cardsBefore, foldsBefore] = [boxes("[data-card]", "card"), boxes("[data-fold]", "fold")];
  apply();
  await nextTick();
  if (still()) return;
  const [cardsNow, foldsNow] = [boxes("[data-card]", "card"), boxes("[data-fold]", "fold")];
  const between = (a, b) => `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
  for (const [id, { el, box }] of cardsNow) {
    const leads = id === leadId;
    const from = cardsBefore.get(id)?.box;
    if (from) {
      if (from.left === box.left && from.top === box.top) continue;
      el.animate([{ transform: between(from, box), zIndex: leads ? 3 : 1 }, { transform: "none", zIndex: leads ? 3 : 1 }], { duration: leads ? 460 : 320, easing: EASE });
    } else {
      const out = foldsBefore.get(columnOf.value[id])?.box;
      if (out) el.animate([{ transform: `${between(out, box)} scale(0.9)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: EASE });
    }
  }
  const home = root.value.getBoundingClientRect();
  for (const [id, { el, box }] of cardsBefore) {
    const into = foldsNow.get(columnOf.value[id])?.box;
    if (cardsNow.has(id) || !into) continue;
    const ghost = el.cloneNode(true);
    delete ghost.dataset.card;
    ghost.inert = true;
    Object.assign(ghost.style, { position: "absolute", left: `${box.left - home.left}px`, top: `${box.top - home.top}px`, width: `${box.width}px`, transform: "", pointerEvents: "none", listStyle: "none" });
    root.value.append(ghost);
    ghost.animate([{ transform: "none", opacity: 1 }, { transform: `${between(into, box)} scale(0.9)`, opacity: 0 }], { duration: 300, easing: EASE }).finished.catch(() => {}).then(() => ghost.remove());
  }
}
/** Changes the list of moves. The card that moved becomes the picked one. */
function change(next, id) {
  return slide(() => {
    drag.value = null;
    menu.value = null;
    moves.value = next;
    if (!id) return;
    opened.value = id;
    // The parent owns the moves, so `board` still shows the old ones here.
    const after = layOut(cards.value, next);
    tab.value = COLUMNS.find((c) => after[c.id].some((item) => item.id === id)).id;
    bareShop.value = null;
    unfolded.value = new Set();
  }, id);
}
async function move(id, to, before) {
  const from = columnOf.value[id];
  if (back.value !== null) return;
  if (from === to && before === undefined) return;
  const { code } = cards.value.find((c) => c.id === id);
  await change([...moves.value, { id, to, before, at: Date.now() }], id);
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
  opened.value = null;
  kind.value = null;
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
  const list = shownIn(COLUMNS[at].id);
  const row = list.findIndex((c) => c.id === id);
  let target = down ? list[row + down] : null;
  for (let i = at + side; side && !target && COLUMNS[i]; i += side) {
    const other = shownIn(COLUMNS[i].id);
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
  if (back.value !== null || event.pointerType === "touch" || event.button !== 0 || event.target.closest(".menu, .move, .detail, .story")) return;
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
  // A folded column has no visible order, so a card dropped there goes on top, and one dropped back stays put.
  if (columns.value.find((c) => c.id === dropped.to).rest.length && dropped.before === null) {
    return columnOf.value[dropped.id] === dropped.to ? change(moves.value) : move(dropped.id, dropped.to);
  }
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
  } else if (back.value !== null) toNow();
  else if (card.value || bareShop.value) focusOn(null);
  else if (kind.value) showKind(null);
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
  for (const [name, fn] of Object.entries(listeners)) window.addEventListener(name, fn);
});
onBeforeUnmount(() => {
  media.removeEventListener("change", resize);
  for (const [name, fn] of Object.entries(listeners)) window.removeEventListener(name, fn);
});

defineExpose({ focus: (options) => title.value.focus(options) });
</script>

<template>
  <div ref="root" class="leasing" :class="{ dragging: drag, past: back !== null }">
    <header>
      <div>
        <h2 ref="title" tabindex="-1">Leasing board</h2>
        <p>Pick a shop to see its work and rent.</p>
      </div>
      <p class="said" role="status">{{ said }}</p>
      <div class="tools">
        <button type="button" :disabled="!moves.length || back !== null" @click="undo">Undo</button>
        <button type="button" :disabled="!moves.length || back !== null" @click="reset">Reset</button>
      </div>
    </header>

    <div class="top-side">
      <div class="plan-side">
        <div class="plan-card" :style="{ '--ratio': frame[2] / frame[3] }">
          <ShopPlan :sample="sample" :shops="shops" :halls="halls" :frame="frame" :lens="lens.id" :selected="shopId" :pins="pins" @pick="pickShop" @pin="openPin($event.id)">
            <polygon v-if="shopId" class="ring" :points="shopById.get(shopId).polygon.map((p) => p.join(',')).join(' ')" />
          </ShopPlan>
        </div>
        <ul class="key" aria-label="Lease left">
          <li v-for="k in lens.key" :key="k.name"><i :class="k.tone" />{{ k.name }}</li>
        </ul>
      </div>
      <button v-if="narrow && back !== null" type="button" class="now" @click="toNow">Looking back. <b>Back to now</b></button>
      <section v-if="!narrow" class="about-card" aria-label="Selected work and its history">
        <div :key="card?.id ?? bareShop?.id ?? 'floor'" class="about">
          <div class="head">
            <div>
              <h3>{{ about.title }}</h3>
              <p class="who">{{ about.facts }} · <b>{{ about.value }}</b> {{ about.note }}</p>
            </div>
            <button v-if="back !== null" type="button" class="go now" @click="toNow">Back to now</button>
            <button v-else-if="action" type="button" class="go" @click="move(card.id, action[1])">{{ action[0] }}</button>
          </div>
          <StoryLine :events="story" :current="currentAt(story, back)" :live="moves.length > 0" :codes="card || bareShop ? null : codes" :next="action && action[1] !== 'check' ? card.next : null" @pick="lookAt" />
        </div>
      </section>
    </div>

    <section class="desk-card" aria-label="Numbers and tools">
      <ShopDesk v-if="deskShop" :key="deskShop.id" :shop="deskShop" @close="wholeFloor" />
      <FloorDesk v-else v-model:lens="lensId" :facts="overview" :kind="kind" @update:kind="showKind" />
    </section>

    <div class="board-side">
      <div class="tabs" role="group" aria-label="Show column">
        <button v-for="c in COLUMNS" :key="c.id" type="button" :data-tab="c.id" :aria-pressed="tab === c.id" @click="tab = c.id">
          {{ c.short ?? c.name }}<span>{{ board[c.id].length }}</span>
        </button>
      </div>

      <div class="columns">
        <section
          v-for="c in columns"
          :key="c.id"
          class="column"
          :class="{ here: tab === c.id, over: drag?.to === c.id }"
          :data-column="c.id"
          :aria-label="`${c.name}, ${c.all.length} cards`"
        >
          <h3>
            <svg viewBox="-35 -35 70 70" aria-hidden="true"><StatusGlyph :status="c.id" /></svg>
            {{ c.name }}<span>{{ c.all.length }}</span>
          </h3>
          <p v-if="c.id === 'doing' && board.doing.length > DOING_LIMIT" class="limit" role="status">
            More than {{ DOING_LIMIT }} at once. Finish one before you start another.
          </p>
          <ul>
            <li
              v-for="item in c.shown"
              :key="item.id"
              class="card"
              :class="{ chosen: item.id === opened, mine: mine(item), held: drag?.id === item.id, 'drop-here': drag?.to === c.id && drag.before === item.id }"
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
              <template v-if="narrow && item.id === opened">
                <CardDetail :card="item" :column="back === null ? c.id : null" @move="move(item.id, $event)" />
                <ShopDesk v-if="facts.has(item.shop)" :key="item.shop" named :shop="facts.get(item.shop)" />
                <StoryLine :events="story" :current="currentAt(story, back)" :live="moves.length > 0" @pick="lookAt" />
              </template>
              <button type="button" class="move" :disabled="back !== null" :aria-expanded="menu === item.id" :aria-label="`Move ${item.code}, ${TYPES[item.type]}, to`" @click="toggleMenu(item.id)">Move to</button>
              <div v-if="menu === item.id" class="menu" role="group" :aria-label="`Move ${item.code} to`">
                <button v-for="to in COLUMNS.filter((x) => x.id !== c.id)" :key="to.id" type="button" @click="move(item.id, to.id)">{{ to.name }}</button>
              </div>
            </li>
          </ul>
          <button v-if="c.rest.length" type="button" class="fold" :data-fold="c.id" :aria-label="`Show ${c.rest.length} more in ${c.name}`" @click="unfold(c.id)">
            <b>+{{ c.rest.length }}</b><span aria-hidden="true"><i v-for="item in c.rest.slice(0, 5)" :key="item.id" :class="tone(item)" /></span>
          </button>
          <p v-if="!c.all.length" class="none">Nothing here yet</p>
        </section>
      </div>
      <section v-if="narrow && moves.length" class="floor">
        <h3>What happened on this floor</h3>
        <StoryLine :events="floor" :current="currentAt(floor, back)" live :codes="codes" @pick="lookAt" />
      </section>
      <p id="board-keys" class="keys">
        <span>Drag a card, or use its Move to button. On a keyboard, press Shift with the left or right arrow.</span>
        The starting columns for renewals and empty shops are made up, like the mall. Your moves stay in this browser tab.
      </p>
    </div>
  </div>
</template>

<style scoped>
.leasing { --ink: #17172b; --blue: #2b4dff; position: relative; display: grid; grid-template: auto 1fr auto auto / max-content minmax(0, 1fr) clamp(250px, 23vw, 330px); gap: 14px 22px; width: 100%; max-width: 1480px; margin: 0 auto; color: var(--ink); }
.leasing.dragging { cursor: grabbing; user-select: none; }
h2, h3, p, ul { margin: 0; padding: 0; list-style: none; }
button { border: 0; font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }

.top-side { display: contents; }
.plan-side { display: contents; }
header { grid-area: 1 / 2; }
.board-side { grid-column: 1 / 3; }
/* The plan takes 40% of the screen below the steps (125px), and the board takes 60%. */
.plan-card { grid-area: 1 / 1 / 4 / 2; align-self: start; width: min(40vw, clamp(190px, 40dvh - 62px, 460px) * var(--ratio)); overflow: hidden; border-radius: 14px; background: #f1f1f2; box-shadow: 0 24px 50px -24px rgba(50, 28, 110, 0.5), 0 2px 8px rgba(50, 28, 110, 0.12); }
.ring { fill: none; stroke: var(--blue); stroke-width: 14; pointer-events: none; }
.key { grid-area: 3 / 2; align-self: end; display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; font-weight: 500; }
.key li { display: flex; align-items: center; gap: 6px; }
.key i { width: 12px; height: 12px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.soon { background: #ff8a9f; } .mid { background: #ffd65c; } .late { background: #a8e6cb; } .empty { background: #fff; }
.food { background: #ff9a7a; } .style { background: #ff9fd6; } .care { background: #6fdcae; } .family { background: #ffd65c; }
.step1 { background: #d8cfff; } .step2 { background: #b3a4ff; } .step3 { background: #8b78ff; }
.about-card { min-width: 0; grid-area: 1 / 3 / 5 / 4; box-sizing: border-box; padding: 20px; border-radius: 20px; background: #fff; box-shadow: 0 1px 2px rgba(50, 28, 110, 0.12), 0 14px 30px -20px rgba(50, 28, 110, 0.4); }
.desk-card { min-width: 0; grid-area: 2 / 2; align-self: start; box-sizing: border-box; padding: 14px 16px; border-radius: 18px; background: #fff; box-shadow: 0 1px 2px rgba(50, 28, 110, 0.12), 0 14px 30px -20px rgba(50, 28, 110, 0.4); }
.about-card h3 { font-size: 20px; line-height: 1.2; font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
.about { display: flex; flex-direction: column; gap: 16px; position: sticky; top: 20px; animation: show 260ms cubic-bezier(0.3, 0.9, 0.3, 1); }
@keyframes show { from { opacity: 0; transform: translateY(8px); } }
.head { display: grid; gap: 14px; }
.who { margin-top: 3px; font-size: 14px; line-height: 1.4; color: #55556c; }
.who b { font-weight: 650; color: var(--ink); }
.go { flex: none; min-height: 44px; padding: 0 20px; border-radius: 13px; background: var(--blue); color: #fff; font-size: 15px; font-weight: 600; }
.go:hover { background: #1c3ce6; }
.go.now { background: var(--ink); }
.go.now:hover { background: #33334f; }
.past .about-card { box-shadow: 0 0 0 2.5px var(--ink); }
.past .move { visibility: hidden; }
.past .card { box-shadow: 0 0 0 1px rgba(23, 23, 43, 0.22); background: #fbfaff; }
.past .card.chosen { box-shadow: 0 0 0 2.5px var(--ink); }
.past .ring { stroke: var(--ink); }

.board-side { min-width: 0; }
header { display: flex; flex-wrap: wrap; align-items: start; gap: 4px 14px; }
header > div:first-child { flex: 1; }
header .said { order: 3; flex-basis: 100%; }
header .said:empty { display: none; }
h2 { font-size: 27px; line-height: 1.16; font-weight: 600; letter-spacing: -0.022em; }
h2:focus { outline: none; }
header p { margin-top: 4px; color: #4c4c52; }
.tools { display: flex; gap: 6px; }
.tools button { min-height: 40px; padding: 0 16px; border-radius: 12px; background: #fff; box-shadow: inset 0 0 0 1px rgba(23, 23, 43, 0.16); font-size: 14px; font-weight: 600; }
.tools button:hover:enabled { background: #ecebf6; }
.tools button:disabled { color: #73737f; background: none; cursor: default; }
header .said { min-height: 21px; margin: 0; font-size: 14px; font-weight: 600; color: var(--ink); }
.tabs { display: none; }

.columns { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; min-height: calc(60dvh - 150px); }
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
.card.mine:not(.chosen) { box-shadow: 0 0 0 1.5px var(--blue); }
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
.fold { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 46px; margin-bottom: 10px; padding: 0 13px; border-radius: 13px; background: #f8f7fd; box-shadow: 0 1px 2px rgba(50, 28, 110, 0.16), 0 5px 0 -1.5px #d9d7e8, 0 9px 0 -3px #cdcade; transition: transform 160ms ease; }
.column ul:not(:empty) + .fold { margin-top: 8px; }
.column:has(.fold) ul:empty { min-height: 0; }
.fold:hover { background: #fff; transform: translateY(-2px); }
.fold b { font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; }
.fold span { display: flex; }
.fold i { width: 17px; height: 17px; margin-left: -5px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px var(--ink), 0 0 0 1.5px #f8f7fd; }
.menu { position: absolute; z-index: 6; left: 6px; right: 6px; top: calc(100% - 6px); display: grid; padding: 5px; border-radius: 13px; background: #fff; box-shadow: 0 18px 40px -12px rgba(50, 28, 110, 0.55), 0 0 0 1px rgba(23, 23, 43, 0.1); }
.menu button { min-height: 40px; padding: 0 11px; border-radius: 9px; background: none; font-size: 14px; font-weight: 500; text-align: left; }
.menu button:hover { background: #eef0ff; }
.card :deep(.detail) { padding: 6px 12px 10px; }
.keys { margin-top: 14px; font-size: 13px; line-height: 1.5; color: #55556c; }

/* Between a tablet and a laptop the numbers run under the plan, because the space beside it is too thin. */
@media (min-width: 981px) and (max-width: 1180px) {
  .plan-card { grid-area: 1 / 1 / 3 / 2; }
  header { grid-area: 1 / 2; }
  .key { grid-area: 2 / 2; }
  .desk-card { grid-area: 3 / 1 / 4 / 3; }
  .leasing { grid-template-rows: 1fr auto auto auto; }
}
@media (min-width: 981px) and (max-height: 800px) {
  .leasing { row-gap: 10px; }
  header p:not(.said) { display: none; }
  .desk-card { padding: 11px 14px; }
}
@media (max-width: 980px) {
  .leasing { display: flex; flex-direction: column; gap: 12px; }
  .top-side { position: sticky; z-index: 4; top: 0; display: block; margin: 0 -16px; padding: 8px 8px 10px; background: var(--soft, #f5f5f7); }
  .plan-side { display: grid; gap: 8px; }
  .plan-card { grid-area: auto; max-width: min(620px, 78svh); width: 100%; margin: 0 auto; }
  .key { grid-area: auto; justify-content: center; gap: 2px 12px; font-size: 12px; }
  .key li:last-child { display: none; }
  .card { scroll-margin: 300px 0 12px; }
  header { gap: 6px 12px; }
  .fold { min-height: 54px; }
  .now { display: block; width: 100%; max-width: 620px; min-height: 44px; margin: 8px auto 0; border-radius: 12px; background: var(--ink); color: #fff; font-size: 14px; }
  .now b { text-decoration: underline; text-underline-offset: 3px; }
  .card :deep(.desk) { margin: 4px 14px 14px; }
  .card :deep(.story) { padding: 10px 14px 0; border-top: 1px solid rgba(23, 23, 43, 0.12); }
  .floor { margin-top: 18px; padding: 16px; border-radius: 18px; background: #fff; }
  .floor h3 { margin-bottom: 12px; font-size: 17px; font-weight: 650; }
  .tools button { min-height: 44px; }
  .tabs { display: flex; gap: 3px; margin-bottom: 10px; padding: 3px; border-radius: 14px; background: #e4e3ee; }
  .tabs button { flex: 1; min-height: 44px; padding: 0 4px; border-radius: 11px; background: none; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .tabs button span { margin-left: 5px; font-weight: 500; color: #55556c; }
  .tabs button[aria-pressed="true"] { background: #fff; box-shadow: 0 1px 4px rgba(40, 20, 100, 0.25); }
  .columns { grid-template-columns: minmax(0, 1fr); min-height: 0; }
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
@media (max-width: 980px) and (max-height: 480px) { .top-side { position: static; } .card { scroll-margin: 12px; } }
@media (prefers-reduced-motion: reduce) {
  .card, .column, .fold { transition: none; }
  .about { animation: none; }
}
</style>
