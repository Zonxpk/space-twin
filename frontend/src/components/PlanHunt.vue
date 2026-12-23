<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from "vue";
import { RouterLink } from "vue-router";
import ShopPlan from "./ShopPlan.vue";
import { LENSES, buildHunt, sqm } from "../demo/hunt.js";
import { HANDLE_AT, HIT, LENGTH, STRIKE, attract, restBy, restWall, strike } from "../demo/attract.js";
import { splitShop } from "../demo/split.js";
import { describeMove, moveCorner, planOf, waysOf } from "../demo/reshape.js";

const props = defineProps({ sample: { type: Object, required: true } });

const { shops, halls, hunt } = buildHunt(props.sample);
const scanned = planOf(shops, halls);
const traced = [...shops.map((s) => s.polygon), ...halls];
/** The largest room that can be split is the one the hero cuts. */
const room = shops.filter((s) => s.split).sort((a, b) => b.area - a.area)[0];
const WIDE = [40, 166, 1920, 1120];
const FIT = [80, 176, 1840, 1056];
const CLOSE = [940, 539.5];
/** Scan paper left around the building up close, so a corner on its edge can still be held. */
const EDGE = 50;
/** The close view sits a little low, so the area tag under the shop stays in it. */
const TAG = 20;

const lens = ref(LENSES[0]);
const found = reactive(new Set([hunt[0].id]));
const selected = shallowRef(room);
const half = ref(null);
/** The plan with the walls the visitor moved. It lasts until another shop is picked. */
const moved = shallowRef(null);
const plan = computed(() => moved.value ?? scanned);
/** The selected shop with its walls where they are now. */
const current = computed(() => plan.value.shops.find((s) => s.id === selected.value.id));
const phase = ref("ready");
const playing = ref(false);
/** The new wall: where it is, how much of its line is drawn, and how far the halves are knocked apart. */
const cut = ref(restWall(room));
const drawn = ref(1);
const apart = ref(0);
const pressed = ref(false);
const pulling = ref(false);
const carded = reactive(new Set([hunt[0].id]));
const lead = ref(null);
const root = ref(null);
const sheet = ref(null);
const guide = shallowRef(room);
const guided = ref(true);
const narrow = ref(false);
const frame = ref(WIDE);
const zoomed = ref(false);

const centre = ({ bounds: [x0, y0, x1, y1] }) => [(x0 + x1) / 2, (y0 + y1) / 2];
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const unread = computed(() => new Set(shops.filter((s) => !s.readable && !found.has(s.id)).map((s) => s.id)));
const pins = computed(() => (phase.value === "ready" || phase.value === "look" ? hunt.filter((s) => !found.has(s.id)).map((s) => ({ id: s.id, shop: s.id, status: "check" })) : []));
const allFound = computed(() => found.size === hunt.length);
const halves = computed(() => (cut.value !== null && drawn.value === 1 ? splitShop(current.value, cut.value) : null));
const shown = computed(() => {
  if (!halves.value) return plan.value.shops;
  const parts = halves.value.parts.map((p, i) => ({ ...p, shift: apart.value * (i ? 1 : -1) }));
  return [...plan.value.shops.filter((s) => s !== current.value), ...parts];
});
const outlined = computed(() => (halves.value ? shown.value.slice(-2) : [current.value]));
/** The corners of the outlined rooms. Those on the new wall move that wall, and the others move the walls that meet there. */
const corners = computed(() => outlined.value.map((part) => part.polygon.map(([x, y]) => {
  const index = current.value.polygon.findIndex((p) => p[0] === x && p[1] === y);
  /** A corner on the new wall sits on one face of it, so its moves count from the middle of the wall. */
  return { x, y, index, start: [index < 0 ? cut.value : x, y], ways: index < 0 ? "across" : waysOf(plan.value, current.value.id, index) };
})));
const card = computed(() => (moved.value ? describeMove(scanned, moved.value, selected.value.id, halves.value) : halves.value?.card ?? selected.value.card));
const bars = computed(() => {
  if (!card.value.bars) return null;
  const [billed, area] = card.value.bars;
  const most = Math.max(billed, area);
  return { "--billed": `${(billed / most) * 100}%`, "--plan": `${(area / most) * 100}%`, "--share": `${Math.min(1, billed / area) * 100}%` };
});
/** The area tag hangs below a shop, or on a small plan inside it, so it covers no codes. Halves carry theirs at the top. */
function tagAt({ bounds: [x0, y0, x1, y1], shift = 0, of }, k) {
  const roomy = k < 1.4;
  if (of) return [(x0 + x1) / 2 + shift, roomy ? y0 + 38 : y0 + (y1 - y0) * 0.5];
  if (roomy || y1 - y0 < 200) return [(x0 + x1) / 2, y1 + 35 * k];
  return [Math.min(x0 + 76 * k, FIT[0] + FIT[2] - 80 * k), y0 + (y1 - y0) * 0.71];
}
const points = (polygon) => polygon.map((p) => p.join(",")).join(" ");
/** The strip between the size billed and the traced wall. */
const gap = computed(() => {
  const { billed, bounds: [x0, y0, x1, y1], area } = selected.value;
  if (!billed || !card.value.bars || billed >= area) return null;
  const from = x0 + (x1 - x0) * (billed / area);
  return { x: from, y: y0, width: x1 - from, height: y1 - y0 };
});
const aside = computed(() => selected.value.bounds[2] > 1500 && selected.value.bounds[1] < 600);
const cursor = computed(() => {
  const [x0, y0, x1, y1] = guide.value.bounds;
  const at = lead.value ?? (guide.value === room ? restBy(room) : [x0 + (x1 - x0) * 0.74, y0 + (y1 - y0) * (y0 > 700 ? 0.2 : 0.72)]);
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
    goal = [clamp(x - w / 2, FIT[0] - EDGE, FIT[0] + FIT[2] + EDGE - w), clamp(y - h / 2 + TAG, FIT[1] - EDGE, FIT[1] + FIT[3] + EDGE - h), w, h];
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

/** The shop lifts off the plan and lands as a card in the panel. */
async function send(shop) {
  carded.delete(shop.id);
  await nextTick();
  const slot = root.value?.querySelector(`[data-slot="${hunt.indexOf(shop)}"]`);
  const drawing = root.value?.querySelector(`[data-shop="${shop.id}"] polygon`);
  if (!slot || !drawing || still()) return carded.add(shop.id);
  const home = root.value.getBoundingClientRect();
  const [from, to] = [drawing.getBoundingClientRect(), slot.getBoundingClientRect()];
  const tile = Object.assign(document.createElement("div"), { className: `tile ${shop.tones[lens.value.id]}`, textContent: shop.code, ariaHidden: "true" });
  Object.assign(tile.style, { left: `${from.left - home.left}px`, top: `${from.top - home.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  root.value.append(tile);
  const box = (rect, lift = 0) => ({ left: `${rect.left - home.left}px`, top: `${rect.top - home.top - lift}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  const small = { left: from.left + from.width / 2 - 36, top: from.top + from.height / 2 - 30, width: 72, height: 60 };
  const flightOver = tile.animate(
    [{ ...box(from), offset: 0 }, { ...box(small, 14), offset: 0.4, borderRadius: "14px" }, { ...box(to), borderRadius: "9px" }],
    { duration: 760, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
  );
  await flightOver.finished.catch(() => {});
  tile.remove();
  carded.add(shop.id);
}

let clock = 0;
let ticker;
let inView = true;
function draw() {
  const now = attract(clock, hunt[0], room);
  phase.value = now.phase;
  lead.value = now.cursor;
  pressed.value = now.pressed;
  selected.value = now.room ? room : hunt[0];
  cut.value = now.cut;
  drawn.value = now.drawn;
  apart.value = now.apart;
  if (!now.found) { found.delete(hunt[0].id); carded.delete(hunt[0].id); }
  else if (!found.has(hunt[0].id)) { found.add(hunt[0].id); send(hunt[0]); }
}
function play(last) {
  ticker = requestAnimationFrame((now) => {
    if (inView && !document.hidden) clock += Math.min(50, now - last);
    if (clock >= LENGTH) return stopPlaying();
    draw();
    play(now);
  });
}
/** The loop ends for good, on the finished edit, as soon as the visitor does anything here. */
function stopPlaying() {
  if (!playing.value) return;
  cancelAnimationFrame(ticker);
  playing.value = false;
  phase.value = "ready";
  lead.value = null;
  pressed.value = false;
  selected.value = room;
  place(restWall(room));
  found.add(hunt[0].id);
  if (clock < HIT) carded.add(hunt[0].id);
}

let blow;
function place(x) {
  cancelAnimationFrame(blow);
  cut.value = x;
  drawn.value = 1;
  apart.value = 0;
}
/** Cuts the open shop in two, with the same strike as the self-playing edit. */
function split() {
  guided.value = false;
  const { low, high } = current.value.split;
  const x = (low + high) / 2;
  if (still()) return place(x);
  const start = performance.now();
  cut.value = x;
  drawn.value = 0;
  const tick = (now) => {
    const ms = Math.max(0, now - start);
    if (ms >= STRIKE) return place(x);
    ({ drawn: drawn.value, apart: apart.value } = strike(ms));
    blow = requestAnimationFrame(tick);
  };
  blow = requestAnimationFrame(tick);
}
function join() {
  guided.value = false;
  half.value = null;
  place(null);
}
function pull(to) {
  const { low, high } = current.value.split;
  guided.value = false;
  place(clamp(to, low, high));
}
let held = null;
function onCorner(event, { start, index }) {
  event.currentTarget.setPointerCapture(event.pointerId);
  pulling.value = true;
  const at = drawingPoint(event);
  held = { from: plan.value, index, by: [at.x - start[0], at.y - start[1]], cut: cut.value };
}
function onCornerMove(event) {
  if (!pulling.value || !held) return;
  const at = drawingPoint(event);
  reshape(held.from, held.index, [at.x - held.by[0], at.y - held.by[1]], held.cut);
}
function letGo() {
  pulling.value = false;
  held = null;
}
function reshape(from, index, to, wall = cut.value) {
  if (index < 0) return pull(to[0]);
  guided.value = false;
  const changed = moveCorner(scanned, from, selected.value.id, index, to);
  if (wall !== null) {
    const { split: range } = changed.shops.find((s) => s.id === selected.value.id);
    if (!range) return;
    place(clamp(wall, range.low, range.high));
  }
  moved.value = changed;
}
function onCornerKey(event, { start, index }) {
  const by = { ArrowRight: [10, 0], ArrowLeft: [-10, 0], ArrowDown: [0, 10], ArrowUp: [0, -10] }[event.key];
  if (event.key === "Escape") return putBack();
  if (!by) return;
  event.preventDefault();
  event.stopPropagation();
  reshape(plan.value, index, [start[0] + by[0], start[1] + by[1]]);
}
/** Puts the walls back where the scan has them, and keeps a split if there is one. */
function putBack() {
  moved.value = null;
  if (cut.value !== null) pull(cut.value);
}
async function undoMove() {
  putBack();
  await nextTick();
  (splitter.value ?? next.value)?.focus({ preventScroll: true });
}
let grabbedAt = 0;
function onGrab(event) {
  event.currentTarget.setPointerCapture(event.pointerId);
  pulling.value = true;
  grabbedAt = drawingPoint(event).x - cut.value;
}
function drawingPoint(event) {
  const svg = event.currentTarget.ownerSVGElement;
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
function onPull(event) {
  if (pulling.value) pull(drawingPoint(event).x - grabbedAt);
}
function onHandleKey(event) {
  const by = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[event.key];
  if (event.key === "Escape") return toggleSplit();
  if (!by) return;
  event.preventDefault();
  event.stopPropagation();
  pull(cut.value + by);
}
const splitter = ref(null);
const next = ref(null);
/** The handle goes away with the wall, so focus moves to the button that brings it back. */
async function toggleSplit() {
  if (cut.value === null) {
    if (narrow.value) show(selected.value);
    return split();
  }
  join();
  await nextTick();
  splitter.value?.focus({ preventScroll: true });
}

/** On a phone the corners only show up close. Going closer keeps every wall that was moved. */
function closer() {
  guided.value = false;
  show(selected.value);
}

function pick(shop) {
  stopPlaying();
  if (narrow.value && (shop.of ?? shop.id) === selected.value.id) {
    if (shop.of) half.value = shop.id;
    return closer();
  }
  if (shop.of) return (half.value = shop.id);
  guided.value = false;
  join();
  moved.value = null;
  selected.value = shops.find((s) => s.id === shop.id);
  if (shop.problem && !found.has(shop.id)) {
    found.add(shop.id);
    send(selected.value);
  }
  if (narrow.value) show(selected.value);
}
function pickNext() {
  const shop = hunt.find((s) => !found.has(s.id));
  pick(shop);
  guide.value = shop;
  guided.value = true;
  if (narrow.value) sheet.value.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
}

let media;
let watcher;
function resize() {
  narrow.value = media.matches;
  show(null, true);
}
onMounted(() => {
  media = window.matchMedia("(max-width: 700px)");
  media.addEventListener("change", resize);
  resize();
  if (still()) return;
  watcher = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.3 });
  watcher.observe(sheet.value);
  playing.value = true;
  draw();
  play(performance.now());
});
onBeforeUnmount(() => {
  media?.removeEventListener("change", resize);
  watcher?.disconnect();
  cancelAnimationFrame(ticker);
  cancelAnimationFrame(flight);
  cancelAnimationFrame(blow);
});
</script>

<template>
  <div ref="root" class="hunt" :class="[`is-${phase}`, { playing, zoomed }]" @pointerdown.capture="stopPlaying" @keydown.capture="stopPlaying">
    <div class="glow" aria-hidden="true" />
    <div ref="sheet" class="sheet">
      <ShopPlan :sample="sample" :shops="shown" :halls="plan.halls" :under="moved ? traced : []" :frame="frame" :lens="lens.id" :selected="halves ? (half ?? halves.parts[0].id) : selected.id" :unread="unread" :strip="phase === 'ready' ? gap : null" :pins="pins" brief @pick="pick" @pin="pick(hunt.find((s) => s.id === $event.shop))">
        <template #default="{ k }">
          <g v-if="phase === 'ready'" :key="selected.id" class="mark">
            <g v-for="(part, n) in outlined" :key="part.id" class="part">
              <g :style="part.shift ? { transform: `translateX(${part.shift}px)` } : undefined">
                <polygon class="outline" :points="points(part.polygon)" :stroke-width="8 * k" />
                <template v-for="(c, i) in corners[n]" :key="i">
                  <g
                    v-if="c.ways"
                    class="pull"
                    :class="c.ways"
                    role="button"
                    tabindex="0"
                    aria-roledescription="movable corner"
                    :aria-label="`Corner ${i + 1} of ${part.code}, ${sqm(part.area)}. Move it with the arrow keys.`"
                    :transform="`translate(${c.x} ${c.y}) scale(${k})`"
                    @touchstart.prevent
                    @pointerdown="onCorner($event, c)"
                    @pointermove="onCornerMove"
                    @pointerup="letGo"
                    @pointercancel="letGo"
                    @keydown="onCornerKey($event, c)"
                  >
                    <rect class="reach" x="-38" y="-38" width="76" height="76" />
                    <rect class="corner" x="-12" y="-12" width="24" height="24" />
                  </g>
                  <circle v-else class="fixed" :cx="c.x" :cy="c.y" :r="8 * k" />
                </template>
              </g>
              <g :transform="`translate(${tagAt(part, k).join(' ')}) scale(${part.of ? Math.min(k, (part.bounds[2] - part.bounds[0] - 16) / 152) : k})`">
                <g :class="{ land: part.of }">
                  <rect class="size" x="-76" y="-23" width="152" height="46" rx="9" />
                  <text class="size-text" y="10">{{ sqm(part.area) }}</text>
                </g>
              </g>
            </g>
            <template v-if="cut !== null">
              <line v-if="drawn < 1" class="blade" :x1="cut" :x2="cut" :y1="current.bounds[1]" :y2="current.bounds[1] + (current.bounds[3] - current.bounds[1]) * drawn" :stroke-width="12 * k" />
              <g v-else>
                <g class="sparks" :style="{ transformOrigin: `${cut}px ${(current.bounds[1] + current.bounds[3]) / 2}px` }" aria-hidden="true">
                  <line v-for="i in 10" :key="i" :x1="cut + (i % 2 ? 26 : -26)" :x2="cut + (i % 2 ? 74 : -74)" :y1="current.bounds[1] + i * 37" :y2="current.bounds[1] + i * 37 + (i - 5.5) * 5" :stroke-width="9 * k" />
                </g>
                <g
                  class="handle"
                  role="slider"
                  tabindex="0"
                  :aria-label="`Move the new wall in ${selected.code}`"
                  :aria-valuenow="Math.round(cut)"
                  :aria-valuemin="Math.round(current.split.low)"
                  :aria-valuemax="Math.round(current.split.high)"
                  :aria-valuetext="outlined.map((p) => `${p.code} ${sqm(p.area)}`).join(', ')"
                  :transform="`translate(${cut} ${current.bounds[1] + (current.bounds[3] - current.bounds[1]) * HANDLE_AT}) scale(${k})`"
                  @touchstart.prevent
                  @pointerdown="onGrab"
                  @pointermove="onPull"
                  @pointerup="pulling = false"
                  @pointercancel="pulling = false"
                  @keydown="onHandleKey"
                >
                  <rect class="reach" x="-34" y="-66" width="68" height="132" />
                  <rect class="grip" x="-12" y="-36" width="24" height="72" rx="12" />
                  <path class="ways" d="M-20 -9l-11 9 11 9M20 -9l11 9-11 9" />
                </g>
              </g>
            </template>
          </g>
        </template>
      </ShopPlan>
      <div v-show="guided" class="cursor" :class="{ pressed }" :style="cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M3 2l18 8-8 3-3 8z" /></svg>
        <b>{{ !playing && guide === room ? "Your turn" : "Space Twin" }}</b>
        <i v-if="pressed" class="ripple" />
      </div>
    </div>
    <button class="whole" type="button" @click="zoomed ? show(null) : closer()">{{ zoomed ? "Whole plan" : "Move the walls" }}</button>

    <section class="glass panel" :class="{ aside }" aria-label="Selected shop">
      <div :aria-live="playing || pulling ? 'off' : 'polite'">
        <h2>{{ card.title }}</h2>
        <dl>
          <div v-for="[label, value] in card.rows" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
        </dl>
        <div v-if="bars" class="bars" aria-hidden="true" :style="bars"><i /><i /></div>
        <p class="value" :class="{ words: !card.value.startsWith('฿') }">{{ card.value }}</p>
        <p class="note">{{ card.note }}</p>
      </div>
      <button v-if="moved" class="next cut" type="button" @click="undoMove">Put the walls back</button>
      <button v-else-if="selected.split" ref="splitter" class="next cut" type="button" @click="toggleSplit">{{ halves ? "Join it again" : "Split this shop" }}</button>
      <RouterLink v-if="allFound" class="next" to="/demo#board">Settle them on the board</RouterLink>
      <button v-else ref="next" class="next" type="button" @click="pickNext">Find the next one</button>
      <div v-if="!moved" class="tray" aria-hidden="true">
        <span v-for="(s, i) in hunt" :key="s.id" :data-slot="i" :class="carded.has(s.id) ? ['full', s.tones[lens.id]] : null">{{ carded.has(s.id) ? s.code : "" }}</span>
      </div>
      <p v-if="!moved" class="count">{{ found.size }} of {{ hunt.length }} problems found</p>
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

:is(li, .tray) .food, .hunt > :deep(.tile.food) { background: #ff9a7a; }
:is(li, .tray) .style, .hunt > :deep(.tile.style) { background: #ff9fd6; }
:is(li, .tray) .care, .hunt > :deep(.tile.care) { background: #6fdcae; }
:is(li, .tray) .family, .hunt > :deep(.tile.family) { background: #ffd65c; }
:is(li, .tray) .step1, .hunt > :deep(.tile.step1) { background: #d8cfff; }
:is(li, .tray) .step2, .hunt > :deep(.tile.step2) { background: #b3a4ff; }
:is(li, .tray) .step3, .hunt > :deep(.tile.step3) { background: #8b78ff; }
:is(li, .tray) .soon, .hunt > :deep(.tile.soon) { background: #ff8a9f; }
:is(li, .tray) .mid, .hunt > :deep(.tile.mid) { background: #ffd65c; }
:is(li, .tray) .late, .hunt > :deep(.tile.late) { background: #a8e6cb; }
:is(li, .tray) .empty, .hunt > :deep(.tile.empty) { background: #fff; }

.handle { pointer-events: all; cursor: ew-resize; touch-action: none; outline: none; }
.reach { fill: transparent; }
.grip { fill: #fff; stroke: var(--blue); stroke-width: 6; }
.handle:hover .grip { fill: #dfe5ff; }
.handle:focus-visible .grip { fill: var(--blue); stroke: var(--ink); }
.mark { pointer-events: none; animation: appear 220ms ease-out; }
.outline { fill: none; stroke: var(--blue); stroke-linejoin: round; }
.blade { stroke: var(--look); stroke-linecap: round; }
.sparks { pointer-events: none; animation: burst 460ms cubic-bezier(0.1, 0.8, 0.3, 1) both; }
.sparks line { stroke: var(--look); stroke-linecap: round; }
@keyframes burst { from { opacity: 1; transform: scaleX(0.3); } to { opacity: 0; transform: scaleX(1.9); } }
.land { animation: land 520ms cubic-bezier(0.2, 1.7, 0.4, 1) 90ms backwards; }
@keyframes land { from { transform: scale(0); } }
.ways { fill: none; stroke: var(--blue); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
.corner { fill: #fff; stroke: var(--blue); stroke-width: 6; }
.pull { pointer-events: all; touch-action: none; outline: none; }
.pull.both { cursor: move; }
.pull.across { cursor: ew-resize; }
.pull.depth { cursor: ns-resize; }
.pull:hover .corner { fill: #dfe5ff; }
.pull:focus-visible .corner { fill: var(--blue); stroke: var(--ink); }
.fixed { fill: var(--blue); }
.size { fill: var(--blue); }
.size-text { fill: #fff; text-anchor: middle; font-size: 29px; font-weight: 600; }
@keyframes appear { from { opacity: 0; } }

.whole { display: none; }

.cursor { position: absolute; pointer-events: none; transition: left 700ms cubic-bezier(0.3, 0.9, 0.3, 1), top 700ms cubic-bezier(0.3, 0.9, 0.3, 1); }
.playing .cursor { transition: none; }
.is-scan .cursor { opacity: 0; }
.cursor svg { transition: transform 120ms ease; transform-origin: 12% 8%; }
.cursor.pressed svg { transform: scale(0.78); }
.cursor svg { display: block; width: 30px; height: 30px; filter: drop-shadow(0 3px 5px rgba(20, 0, 80, 0.3)); }
.ripple { position: absolute; left: -23px; top: -23px; width: 52px; height: 52px; border-radius: 50%; border: 3px solid var(--look); animation: ripple 480ms ease-out both; }
@keyframes ripple { from { opacity: 1; transform: scale(0.15); } to { opacity: 0; transform: scale(1.35); } }
.cursor path { fill: var(--look); stroke: #fff; stroke-width: 1.6; stroke-linejoin: round; }
.cursor b { position: absolute; left: 23px; top: 25px; padding: 6px 11px; border-radius: 4px 14px 14px; background: var(--look); color: #22000b; font-size: 14px; font-weight: 650; white-space: nowrap; }

.glass { background: linear-gradient(160deg, rgba(255, 255, 255, 0.84), rgba(243, 240, 255, 0.7)); backdrop-filter: blur(20px) saturate(1.8); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.65), inset 1.5px 2px 1px #fff, inset -10px -12px 22px -12px rgba(255, 255, 255, 0.95), inset 0 -14px 26px -18px rgba(92, 60, 255, 0.4), 0 24px 50px -18px rgba(40, 20, 100, 0.45); }
.panel { position: absolute; z-index: 2; top: -26px; right: -112px; display: flex; flex-direction: column; width: 272px; min-height: 326px; padding: 20px; border-radius: 24px; transition: opacity 300ms ease, transform 480ms cubic-bezier(0.3, 0.9, 0.3, 1), right 480ms cubic-bezier(0.3, 0.9, 0.3, 1); }
.panel.aside { right: 21.5%; }
.is-scan .panel, .is-read .panel, .is-look .panel { opacity: 0; transform: translateY(14px); }
.panel h2 { font-size: 19px; line-height: 1.2; font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
.panel dl { margin-top: 12px; font-size: 14px; }
.panel dl div { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; }
.panel dt { color: #45455f; }
.panel dd { font-weight: 600; font-variant-numeric: tabular-nums; }
.bars { display: grid; gap: 5px; margin-top: 7px; }
.bars i { width: var(--plan); height: 9px; border-radius: 9px; background: linear-gradient(90deg, var(--blue) var(--share), var(--look) 0); }
.bars i:first-child { width: var(--billed); background: #8f8cc0; }
.value { margin-top: 12px; font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.value.words { font-size: 21px; letter-spacing: -0.025em; }
.note { margin-top: 3px; font-size: 14px; line-height: 1.4; color: #45455f; }
.next { display: block; box-sizing: border-box; width: 100%; margin-top: auto; padding: 13px; border: 0; border-radius: 14px; background: var(--blue); color: #fff; font: inherit; font-size: 15px; font-weight: 600; text-align: center; text-decoration: none; cursor: pointer; }
.panel > div:first-child { margin-bottom: 16px; }
.next:hover { background: #1c3ce6; }
.next.cut { padding: 10px; background: none; box-shadow: inset 0 0 0 1.5px rgba(23, 23, 43, 0.3); color: var(--ink); }
.next.cut:hover { background: #fff; }
.next.cut + .next { margin-top: 8px; }
.tray { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-top: 12px; }
.tray span { display: grid; place-items: center; height: 26px; border-radius: 8px; box-shadow: inset 0 0 0 1.5px rgba(23, 23, 43, 0.22); font-size: 12px; font-weight: 700; letter-spacing: -0.02em; }
.tray .full { box-shadow: inset 0 0 0 1.5px var(--ink); }
.hunt > :deep(.tile) { position: absolute; z-index: 3; display: grid; place-items: center; box-sizing: border-box; border: 2px solid var(--ink); font-size: 14px; font-weight: 700; pointer-events: none; box-shadow: 0 18px 34px -12px rgba(40, 20, 100, 0.55); }
.count { margin-top: 8px; font-size: 13px; text-align: center; color: #45455f; font-variant-numeric: tabular-nums; }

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
  .hunt { display: grid; margin: 0 var(--phone-gutter); }
  .sheet { scroll-margin-top: 16px; }
  .hunt:not(.zoomed) .part > :not(:first-child), .hunt:not(.zoomed) :is(.pull, .fixed) { display: none; }
  .pull .reach { x: -59px; y: -59px; width: 118px; height: 118px; }
  .whole { position: relative; display: block; justify-self: center; min-height: 44px; margin-top: 16px; padding: 0 20px; border: 0; border-radius: 999px; background: #fff; box-shadow: 0 0 0 1px rgba(23, 23, 43, 0.1), 0 6px 18px -6px rgba(50, 28, 110, 0.35); color: var(--ink); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  .cursor b { display: none; }
  .cursor svg { width: 23px; height: 23px; }
  .panel, .panel.aside { position: static; order: 2; width: auto; min-height: 0; margin-top: 32px; padding: 24px 20px; transform: none; }
  .panel dl { margin-top: 16px; font-size: 15px; }
  .panel dl div { padding: 6px 0; }
  .bars { margin-top: 12px; }
  .value { margin-top: 20px; }
  .panel > div:first-child { margin-bottom: 24px; }
  .next, .next.cut { min-height: 50px; }
  .next.cut + .next { margin-top: 12px; }
  .tray { margin-top: 20px; }
  .bar { position: static; order: 1; width: auto; max-width: none; margin: 20px 0 0; padding: 0; background: none; backdrop-filter: none; box-shadow: none; }
  .lenses { display: none; }
  .bar ul { justify-content: center; gap: 8px 16px; padding: 0; font-weight: 500; }
}
@media (prefers-reduced-motion: reduce) {
  .glow::before, .mark, .land { animation: none; }
  .sparks, .ripple { display: none; }
  .panel, .cursor, .cursor svg { transition: none; }
}
</style>
