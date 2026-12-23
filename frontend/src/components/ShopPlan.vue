<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import StatusGlyph from "./StatusGlyph.vue";
import { sharedStart } from "../demo/hunt.js";

const props = defineProps({
  sample: { type: Object, required: true },
  shops: { type: Array, required: true },
  halls: { type: Array, required: true },
  /** The rooms as scanned, laid under a changed plan so moved walls stay dark. */
  under: { type: Array, default: () => [] },
  frame: { type: Array, required: true },
  lens: { type: String, default: "type" },
  selected: { type: String, default: null },
  unread: { type: Set, default: () => new Set() },
  /** A strip of one shop to colour in, drawn under its name. */
  strip: { type: Object, default: null },
  pins: { type: Array, default: () => [] },
  live: { type: Boolean, default: true },
  /** On a phone, drop the letter most codes share while the plan is small: G-05 becomes 05. */
  brief: { type: Boolean, default: false },
});
const emit = defineEmits(["pick", "pin"]);

const svg = ref(null);
const width = ref(1080);
const phone = ref(false);
/** Drawing units per screen pixel. Text and pins grow with it so they stay readable on a phone. */
const u = computed(() => props.frame[2] / width.value);
const k = computed(() => Math.max(1, u.value / 2.6));
const size = computed(() => ({ code: Math.max(38, 11.5 * u.value), small: Math.max(30, 11 * u.value), name: Math.max(25, 10.5 * u.value) }));

const tiny = computed(() => props.brief && phone.value && k.value > 1.4);
const start = computed(() => (tiny.value ? sharedStart(props.shops.map((s) => s.code)) : ""));
function codeOf({ code }) {
  if (code === "Unread label") return "?";
  return code.startsWith(start.value) ? code.slice(start.value.length) : code;
}

const points = (polygon) => polygon.map((p) => p.join(",")).join(" ");
const isKiosk = ({ bounds: [, y0, , y1] }) => y1 - y0 < 100;

function lines({ name, bounds: [x0, y0, x1, y1] }) {
  if (!name || u.value > 3.2 || x1 - x0 < 160 || y1 - y0 < 200) return [];
  if (name.length * size.value.name * 0.52 < x1 - x0 - (props.brief && phone.value ? 50 : 10)) return [name];
  const words = name.split(" ");
  return [words.slice(0, -1).join(" "), words.at(-1)];
}

const drawn = computed(() => {
  const roomy = k.value < 1.2;
  return props.shops.map((shop) => {
    const [x0, y0, x1, y1] = shop.bounds;
    const kiosk = isKiosk(shop);
    const mine = props.pins.filter((p) => p.shop === shop.id).length;
    const text = lines(shop);
    const at = { x: (x0 + x1) / 2, y: shop.labelAt || shop.polygon.length > 5 ? y0 + (y1 - y0) * 0.34 : (y0 + y1) / 2, anchor: "middle" };
    if (kiosk && !roomy) Object.assign(at, mine || (tiny.value && x0 < props.frame[0] + props.frame[2] / 2) ? { x: x0 - 14, anchor: "end" } : { x: x1 + 14, anchor: "start" });
    else if (y1 - y0 > 200 && (mine > 1 || (mine && !roomy))) at.y = y0 + (y1 - y0) * (text.length ? 0.7 : tiny.value && mine > 1 ? 0.88 : 0.8);
    return {
      ...shop,
      shop,
      kiosk,
      at,
      lines: text,
      points: points(shop.polygon),
      delay: `${Math.round(((x0 - 100) / 1800) * 1100 + (y0 / 1320) * 250)}ms`,
    };
  });
});

const placedPins = computed(() => {
  const seen = {};
  return props.pins.flatMap((pin) => {
    const shop = props.shops.find((s) => s.id === pin.shop);
    if (!shop) return [];
    const nth = (seen[pin.shop] = (seen[pin.shop] ?? -1) + 1);
    const [x0, y0, x1, y1] = shop.bounds;
    const n = k.value;
    if (isKiosk(shop)) return [{ ...pin, x: x1 + 38 * n - 30, y: y0 - 14 + (n - 1) * 24 }];
    if (y1 - y0 < 200) return [{ ...pin, x: tiny.value ? x0 : x1 - 24 * n, y: y0 - (tiny.value ? 12 : 8) * n }];
    return [{ ...pin, x: x0 + 42 * n, y: y0 + (42 + nth * 68) * n }];
  });
});

const order = computed(() => [...drawn.value].sort((a, b) => a.bounds[1] - b.bounds[1] || a.bounds[0] - b.bounds[0]));
const entry = computed(() => (order.value.some((d) => d.id === props.selected) ? props.selected : order.value[0].id));
async function step(event) {
  const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!by || !props.live) return;
  event.preventDefault();
  const list = order.value;
  const at = list.findIndex((d) => d.id === entry.value);
  const next = list[(at + by + list.length) % list.length];
  emit("pick", next.shop);
  await nextTick();
  svg.value.querySelector(`[data-shop="${next.id}"]`).focus();
}

let watcher;
onMounted(() => {
  const media = window.matchMedia("(max-width: 700px)");
  phone.value = media.matches;
  watcher = new ResizeObserver(([entry]) => {
    width.value = entry.contentRect.width || width.value;
    phone.value = media.matches;
  });
  watcher.observe(svg.value);
  width.value = svg.value.clientWidth || width.value;
});
onBeforeUnmount(() => watcher?.disconnect());
</script>

<template>
  <svg
    ref="svg"
    class="shop-plan"
    :viewBox="frame.join(' ')"
    :role="live ? 'group' : 'img'"
    :aria-label="`${sample.name}, ${sample.level}.${live ? ' Use the arrow keys to move between shops.' : ''}`"
    @keydown="step"
  >
    <image :href="sample.image" :width="sample.width" :height="sample.height" />
    <polygon v-for="(room, i) in under" :key="`under-${i}`" class="under" :points="points(room)" />
    <polygon v-for="(hall, i) in halls" :key="i" class="hall" :points="points(hall)" />
    <g
      v-for="d in drawn"
      :key="d.id"
      class="shop"
      :class="{ live, chosen: d.id === selected }"
      :data-shop="d.id"
      :style="{ '--delay': d.delay, transform: d.shift ? `translateX(${d.shift}px)` : undefined }"
      :role="live ? 'button' : undefined"
      :tabindex="live ? (d.id === entry ? 0 : -1) : undefined"
      :aria-pressed="live ? d.id === selected : undefined"
      :aria-label="live ? (unread.has(d.id) ? 'Unread label' : [d.code, d.name].filter(Boolean).join(' ')) : undefined"
      @click="live && emit('pick', d.shop)"
      @keydown.enter.prevent="live && emit('pick', d.shop)"
      @keydown.space.prevent="live && emit('pick', d.shop)"
    >
      <rect v-if="d.kiosk && k > 1.4" class="hit" :x="d.bounds[0] - 100" :y="d.bounds[1] - 50" :width="d.bounds[2] - d.bounds[0] + 200" height="164" />
      <polygon :class="d.tones[lens]" :points="d.points" />
      <rect v-if="strip && d.id === selected" class="strip" v-bind="strip" />
      <template v-if="!unread.has(d.id)">
        <text class="code" :style="{ fontSize: `${d.lines.length || (k > 1.4 && !d.kiosk) ? size.code : size.small}px`, textAnchor: d.at.anchor }" :x="d.at.x" :y="d.lines.length ? d.at.y : d.at.y + size.small * 0.36">{{ codeOf(d) }}</text>
        <text v-for="(line, i) in d.lines" :key="line" class="name" :style="{ fontSize: `${size.name}px` }" :x="d.at.x" :y="d.at.y + size.name * (1.48 + i * 1.2)">{{ line }}</text>
      </template>
    </g>
    <slot :k="k" />
    <g
      v-for="pin in placedPins"
      :key="pin.id"
      class="pin"
      :class="{ live, chosen: pin.chosen }"
      :data-pin="pin.id"
      :transform="`translate(${pin.x} ${pin.y}) scale(${k * (pin.chosen ? 1.18 : 1)})`"
      @click="live && emit('pin', pin)"
    >
      <g :key="pin.status" class="pop"><StatusGlyph :status="pin.status" /></g>
    </g>
  </svg>
</template>

<style scoped>
.shop-plan { display: block; width: 100%; height: auto; }
polygon { stroke: #17172b; stroke-width: 5; stroke-linejoin: round; }
.hall { fill: #f4f3fb; }
.under { fill: #17172b; }
.hall, .shop { transition: opacity 420ms ease var(--delay, 200ms); }
.shop { outline: none; }
.shop.live, .pin.live { cursor: pointer; }
.shop polygon { transition: fill 320ms ease; }
.shop.live:hover polygon { filter: brightness(1.06) saturate(1.1); }
.shop:focus-visible polygon { stroke: #2b4dff; stroke-width: 14; }
.strip { fill: #ff3366; opacity: 0.85; pointer-events: none; }
.hit { fill: transparent; }
text { fill: #17172b; text-anchor: middle; pointer-events: none; }
.code { font-weight: 700; letter-spacing: -0.02em; }
.name { font-weight: 500; }

.food { fill: #ff9a7a; }
.style { fill: #ff9fd6; }
.care { fill: #6fdcae; }
.family { fill: #ffd65c; }
.step1 { fill: #d8cfff; }
.step2 { fill: #b3a4ff; }
.step3 { fill: #8b78ff; }
.soon { fill: #ff8a9f; }
.mid { fill: #ffd65c; }
.late { fill: #a8e6cb; }
.empty { fill: #fff; stroke-dasharray: 16 11; }

.pop { animation: pop 420ms cubic-bezier(0.2, 1.5, 0.4, 1) backwards; }
.pin.live:hover { filter: brightness(1.25); }
@keyframes pop { from { transform: scale(0); } }
@media (prefers-reduced-motion: reduce) {
  .pop { animation: none; }
  .hall, .shop, .shop polygon { transition: none; }
}
</style>
