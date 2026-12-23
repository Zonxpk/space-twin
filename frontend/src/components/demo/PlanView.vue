<script setup>
import { computed } from "vue";
import { describeUnit } from "../../demo/plan.js";

const props = defineProps({
  sample: { type: Object, required: true },
  spaces: { type: Array, required: true },
  units: { type: Array, required: true },
  step: { type: String, required: true },
  layer: { type: String, default: "occupancy" },
  selected: { type: String, default: null },
  focus: { type: Object, default: null },
  flagged: { type: Object, required: true },
  frame: { type: Array, default: null },
  highlight: { type: String, default: null },
});
const emit = defineEmits(["select"]);

const path = (space) =>
  [space.polygon, ...space.holes].map((ring) => `M${ring.map((p) => p.join(" ")).join("L")}Z`).join("");

const camera = computed(() => {
  const { width, height, skew } = props.sample;
  if (props.step === "scan") return `rotate(${skew}deg)`;
  if (!props.focus) return "none";
  const [x0, y0, x1, y1] = props.focus.bounds;
  const scale = Math.min(2.6, (width * 0.5) / (x1 - x0), (height * 0.62) / (y1 - y0));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return `translate(${width / 2 - cx * scale}px, ${height / 2 - cy * scale}px) scale(${scale})`;
});

const described = computed(() => new Map(props.units.map((u) => [u.id, describeUnit(u)])));
const shapes = computed(() =>
  props.spaces.map((space) => ({ space, d: path(space), unit: described.value.get(space.id) ?? null })),
);

function rentBand(value) {
  if (value == null) return "none";
  return value < 1000 ? "b1" : value < 1400 ? "b2" : value < 1900 ? "b3" : "b4";
}

function tone({ space, unit }) {
  if (!space.lettable) return "common";
  if (props.step !== "decide") {
    if (props.step === "scan" || props.step === "read") return "hidden";
    if (props.step === "measure") return "traced";
    return props.flagged.has(space.id) ? "check" : "linked";
  }
  if (space.id === props.highlight) return "check";
  if (unit.status === "excluded") return "common";
  if (unit.status === "unlinked") return "check";
  if (props.layer === "area") return unit.raised ? "check" : "none";
  if (unit.status === "vacant") return "vacant";
  if (props.layer === "expiry") return unit.months <= 6 ? "b4" : unit.months <= 12 ? "b3" : unit.months <= 24 ? "b2" : "b1";
  if (props.layer === "rent") return rentBand(unit.rentPerSqm);
  return "b2";
}

const interactive = (space) => space.lettable && ["measure", "match", "decide"].includes(props.step);
const spoken = ({ space, unit }) =>
  [unit?.code ?? space.name, unit?.tenant ?? (unit?.status === "vacant" ? "vacant" : null), `${space.area} square metres`].filter(Boolean).join(", ");

const centre = (space) => {
  if (space.anchor && (space.label || !space.lettable)) return [space.anchor[0] + space.anchor[2] / 2, space.anchor[1] + space.anchor[3] / 2];
  const [x0, y0, x1, y1] = space.bounds;
  return [(x0 + x1) / 2, (y0 + y1) / 2];
};
const fits = (text, space, size) => text && text.length * size * 0.5 < space.bounds[2] - space.bounds[0] - 16;
const roomFor = (space) => space.bounds[3] - space.bounds[1] > 120;

function select(space) {
  if (interactive(space)) emit("select", space.id);
}
</script>

<template>
  <svg
    class="plan"
    :class="`at-${step}`"
    :viewBox="(frame ?? [0, 0, sample.width, sample.height]).join(' ')"
    role="group"
    :aria-label="`${sample.name}, ${sample.level} floor plan`"
  >
    <defs>
      <pattern id="vacant-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="16" height="16" fill="#fff" />
        <path d="M0 0V16" stroke="#8a8a91" stroke-width="3" />
      </pattern>
    </defs>
    <g class="camera" :style="{ transform: camera }">
      <image class="scan" :href="sample.image" :width="sample.width" :height="sample.height" />

      <g class="spaces">
        <path
          v-for="shape in shapes"
          :key="shape.space.id"
          :d="shape.d"
          fill-rule="evenodd"
          class="space"
          :class="[tone(shape), { selected: selected === shape.space.id, live: interactive(shape.space) }]"
          :tabindex="interactive(shape.space) ? 0 : undefined"
          :role="interactive(shape.space) ? 'button' : undefined"
          :aria-pressed="interactive(shape.space) ? selected === shape.space.id : undefined"
          :aria-label="interactive(shape.space) ? spoken(shape) : undefined"
          :aria-hidden="interactive(shape.space) ? undefined : true"
          @click="select(shape.space)"
          @keydown.enter="select(shape.space)"
          @keydown.space.prevent="select(shape.space)"
        />
      </g>

      <g v-if="step === 'read'" class="tokens" aria-hidden="true">
        <rect
          v-for="(token, i) in sample.tokens"
          :key="i"
          :x="token.box[0] - 5"
          :y="token.box[1] - 4"
          :width="token.box[2] + 10"
          :height="token.box[3] + 8"
          rx="4"
          :style="{ animationDelay: `${i * 14}ms` }"
        />
      </g>

      <g v-if="step === 'measure'" class="dimension" aria-hidden="true">
        <path :d="`M${sample.dimension.x0} ${sample.dimension.y}H${sample.dimension.x1}`" />
        <circle :cx="sample.dimension.x0" :cy="sample.dimension.y" r="11" />
        <circle :cx="sample.dimension.x1" :cy="sample.dimension.y" r="11" />
      </g>

      <g v-if="step === 'decide'" class="names" aria-hidden="true">
        <g v-for="shape in shapes" :key="shape.space.id" :class="tone(shape)" :transform="`translate(${centre(shape.space).join(' ')})`">
          <text class="code" y="8">{{ shape.unit ? (shape.unit.code === 'Unread label' ? '?' : shape.unit.code) : shape.space.name }}</text>
          <text v-if="shape.unit && roomFor(shape.space) && fits(shape.unit.tenant ?? 'Vacant', shape.space, 21)" class="tenant" y="38">
            {{ shape.unit.tenant ?? (shape.unit.status === 'vacant' ? 'Vacant' : '') }}
          </text>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.plan { display: block; width: 100%; height: 100%; overflow: hidden; }
.camera { transform-origin: 0 0; transition: transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.at-scan .camera { transform-origin: 50% 50%; }
.scan { transition: opacity 500ms ease; }
.at-measure .scan, .at-match .scan { opacity: 0.55; }
.at-decide .scan { opacity: 0.1; }

.space { fill: transparent; stroke: transparent; stroke-width: 4; stroke-linejoin: round; transition: fill 350ms ease, stroke 350ms ease; }
.space.live { cursor: pointer; }
.space.hidden { pointer-events: none; }
.space.traced { fill: rgba(94, 106, 210, 0.14); stroke: #5e6ad2; }
.space.linked { fill: rgba(94, 106, 210, 0.1); stroke: rgba(94, 106, 210, 0.55); }
.space.check { fill: rgba(217, 119, 6, 0.2); stroke: #b45309; stroke-width: 6; }
.at-review .space.linked { fill: transparent; stroke: transparent; }
.at-decide .space { stroke: #fff; stroke-width: 6; }
.at-decide .space.common { fill: #ececf0; }
.at-decide .space.none { fill: #dfe0e6; }
.at-decide .space.check { fill: #fbdcae; stroke: #b45309; }
.at-decide .space.vacant { fill: url(#vacant-hatch); stroke: #6e6e73; stroke-width: 4; }
.at-decide .space.b1 { fill: #dfe2f8; }
.at-decide .space.b2 { fill: #b9c0ef; }
.at-decide .space.b3 { fill: #7f8ae0; }
.at-decide .space.b4 { fill: #3d489f; }
.space.live:hover { stroke: #0b0b0f; }
.space.selected { stroke: #0b0b0f !important; stroke-width: 9; }
.space:focus { outline: none; }
.space:focus-visible { stroke: #0b0b0f; stroke-width: 11; }

.tokens rect { fill: rgba(94, 106, 210, 0.13); stroke: #5e6ad2; stroke-width: 3; animation: appear 260ms ease both; }
.dimension path { stroke: #5e6ad2; stroke-width: 7; }
.dimension circle { fill: #fff; stroke: #5e6ad2; stroke-width: 6; }

.names { pointer-events: none; }
.names text { text-anchor: middle; fill: #0b0b0f; paint-order: stroke; }
.names .code { font-size: 31px; font-weight: 600; }
.names .tenant { font-size: 21px; }
.names .common .code { font-size: 21px; font-weight: 500; fill: #6e6e73; }
.names .b4 text { fill: #fff; }
.names .vacant text { stroke: #fff; stroke-width: 10px; stroke-linejoin: round; }

@keyframes appear { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .camera, .scan, .space { transition: none; }
  .tokens rect { animation: none; }
}
</style>
