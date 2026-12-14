<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { findFloors, splitRooms } from "../utils/segmentFloor.js";
import { actions, matchRecords, types } from "../utils/hotelSample.js";

const props = defineProps({ index: Number, steps: Array, embedded: Boolean });
const emit = defineEmits(["back", "next", "skip", "finish"]);
const titles = [
  ["Read the floor plan", "Extract the walls and separate the rooms from the Harbor House PDF."],
  ["Check the boundaries", "Compare the shaded interiors with the drawing. Doorways are bridged and the stairs and landing share one region."],
  ["Review room labels", "Select a space to edit its record. Suggested labels follow a manual review of this sample."],
  ["Plan the next shift", "Choose a space and change its status. The map and service instructions update together."],
  ["Explore your twin", "Filter the floor by work remaining. Select a space to inspect its record or update the team’s next task."],
];
const nextText = ["Extract floor", "Review labels", "Set room status", "Explore twin"];
const panel = ref(null), dockVisible = ref(false), desk = ref(null), heading = ref(null), source = shallowRef(null), floor = ref(null);
const rooms = ref([]), selected = ref("201"), raw = ref(false), pendingOnly = ref(false);
const busy = ref("Opening sample PDF…"), error = ref("");
const editing = ref(false);
const current = computed(() => rooms.value.find(r => r.id === selected.value));
const operating = computed(() => props.index >= 3);
const needsWork = room => !["Ready", "Occupied"].includes(room.status);
const pending = computed(() => rooms.value.filter(needsWork));
const visible = computed(() => pendingOnly.value ? pending.value : rooms.value);
const label = r => r.name.trim() || r.id;
const planUrl = import.meta.env.BASE_URL + "harbor-house-floor-02.pdf";
const frame = computed(() => {
  const f = floor.value;
  return props.index && f ? [f.x - 20, f.y - 20, f.width + 40, f.height + 40].join(" ") : "0 0 2000 " + source.value?.height;
});
let disposed = false, loading, dockObserver;
const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
async function openPlan() {
  source.value = null;
  busy.value = "Opening sample PDF…";
  error.value = "";
  try {
    const [pdf, worker] = await Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
    if (disposed) return;
    pdf.GlobalWorkerOptions.workerSrc = worker.default;
    loading = pdf.getDocument(planUrl);
    const page = await (await loading.promise).getPage(1);
    busy.value = "Rendering page 1…";
    const viewport = page.getViewport({ scale: 2000 / page.getViewport({ scale: 1 }).width });
    if (!(viewport.height > 500 && viewport.height < 3000)) throw Error("Page dimensions");
    const canvas = document.createElement("canvas");
    canvas.width = 2000;
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;
    source.value = { url: canvas.toDataURL(), height: canvas.height, ctx };
  } catch {
    error.value = "The sample PDF could not open. Check the connection and try again.";
  } finally {
    await loading?.destroy().catch(() => {});
    loading = null;
    busy.value = "";
  }
}

async function advance(skip = false) {
  if (busy.value) return;
  if (!rooms.value.length) {
    try {
      error.value = "";
      busy.value = "Tracing exterior walls…";
      await paint();
      if (disposed) return;
      const data = source.value.ctx.getImageData(0, 0, 2000, source.value.height);
      const plan = findFloors(data);
      const target = plan.floors.at(-1);
      if (!target) throw Error("No floor outline");
      busy.value = "Closing door gaps and separating interiors…";
      await paint();
      if (disposed) return;
      const matched = matchRecords(splitRooms(plan, target), target);
      if (!matched) throw Error("Unexpected room layout");
      floor.value = target;
      rooms.value = matched;
    } catch {
      error.value = "The detected spaces could not be matched to this floor plan. Reload the sample and run extraction again.";
      return;
    } finally {
      busy.value = "";
    }
  }
  emit(skip ? "skip" : "next");
}

function choose(id) {
  editing.value = false;
  selected.value = id;
  raw.value = false;
}
function filterRooms() {
  pendingOnly.value = !pendingOnly.value;
  if (pendingOnly.value && !needsWork(current.value)) choose(pending.value[0].id);
}
function setStatus(status) {
  current.value.status = status;
  if (pendingOnly.value && !needsWork(current.value)) pendingOnly.value = false;
}
function normalizeName() {
  current.value.name = label(current.value);
}
function setArea(event) {
  const field = event.target;
  if (field.validity.valid) current.value.area = field.value;
  else field.value = current.value.area;
}
watch(() => props.index, async () => {
  editing.value = pendingOnly.value = raw.value = false;
  await nextTick();
  heading.value?.focus({ preventScroll: true });
  (window.matchMedia("(max-width: 900px)").matches ? desk.value : panel.value)?.scrollIntoView({ block: "start", behavior: "instant" });
});
onMounted(() => {
  dockObserver = new IntersectionObserver(([entry]) => {
    dockVisible.value = entry.isIntersecting;
  }, { rootMargin: "-12% 0px -16% 0px" });
  dockObserver.observe(panel.value);
  openPlan();
});
onBeforeUnmount(() => {
  disposed = true;
  dockObserver?.disconnect();
  loading?.destroy();
});
</script>

<template>
  <div class="hotel" ref="panel">
    <header v-if="!embedded">
      <RouterLink to="/" class="brand"><i aria-hidden="true"></i>Space Twin</RouterLink>
      <span>Hotel operations demo</span>
      <RouterLink to="/">Exit demo ↗</RouterLink>
    </header>
    <div class="demo-wrap">
      <div class="top">
        <component :is="embedded ? 'h2' : 'h1'" class="property-heading">Harbor House <span>/ Floor 02</span></component>
        <p>Fictional property &amp; records · Session only</p>
      </div>
      <nav aria-label="Demo progress">
        <ol>
          <li v-for="(step, i) in steps" :key="step.id" :aria-current="index === i ? 'step' : undefined" :class="{ done: index > i }">
            <b>{{ index > i ? "✓" : i + 1 }}</b>{{ ["Source", "Isolate", "Label", "Operate", "Twin"][i] }}
          </li>
        </ol>
      </nav>
      <div class="desk" ref="desk">
        <section class="drawing" aria-label="Floorplan viewer">
          <div class="toolbar">
            <strong>{{ !index ? "Harbor House floor plan" : "Detected spaces" }}</strong>
            <button v-if="index" :aria-pressed="raw" @click="raw = !raw">{{ raw ? "Show overlay" : "Source only" }}</button>
            <a v-else :href="planUrl" target="_blank" rel="noopener">Open PDF ↗</a>
          </div>
          <div class="board">
            <svg v-if="source" :viewBox="frame" role="img" :aria-label="!index ? 'Harbor House architectural drawing for Floor 02.' : raw ? 'Original second floor' : 'Second floor with detected spaces. Use the space list to select.'">
              <defs v-if="index">
                <clipPath id="source-crop"><rect :x="floor.x - 20" :y="floor.y - 20" :width="floor.width + 40" :height="floor.height + 40" /></clipPath>
              </defs>
              <image :href="source.url" width="2000" :height="source.height" :clip-path="index ? 'url(#source-crop)' : undefined" />
              <g v-if="index && !raw" :transform="'translate('+floor.x+' '+floor.y+')'">
                <g v-for="r in rooms" :key="r.id" :class="['region',{chosen: r.id === selected, dim: pendingOnly && !needsWork(r)}]"
                  :data-state="operating ? r.status : ''" @click="(!pendingOnly || needsWork(r)) && choose(r.id)">
                  <path :d="r.path" shape-rendering="crispEdges" />
                  <g v-if="index >= 2" :transform="'translate('+r.cx+' '+r.cy+')'">
                    <rect :x="-102" :width="204" :y="operating ? -46 : -28" :height="operating ? 92 : 56" rx="10" />
                    <text class="map-name" :y="operating ? -9 : 9">{{ label(r).length > 12 ? r.id : label(r) }}</text>
                    <text class="map-id" y="10">{{ r.id }}</text>
                    <text v-if="operating" y="26" class="state">{{ r.status }}</text>
                  </g>
                </g>
              </g>
            </svg>
            <div v-if="busy" class="loading" role="status"><progress aria-label="Processing"></progress>{{ busy }}</div>
          </div>
          <div class="caption">
            <span>{{ !index ? "A-102 · Floor 02" : raw ? "Original PDF crop" : rooms.length + " spaces · Approximate boundaries" }}</span>
            <span>{{ index ? "Floor 02" : "PDF" }}</span>
          </div>
        </section>
        <section class="inspector" aria-labelledby="title">
          <p class="kicker">Step {{ index + 1 }} of 5</p>
          <component :is="embedded ? 'h3' : 'h2'" id="title" class="step-heading" tabindex="-1" ref="heading">{{ titles[index][0] }}</component>
          <p>{{ titles[index][1] }}</p>
          <template v-if="!index">
            <dl>
              <div><dt>Drawing</dt><dd>A-102 · Guest floor</dd></div>
              <div><dt>Processing</dt><dd>Local computer vision</dd></div>
            </dl>
            <p class="note">Room shapes come from the drawing. Names and service data are examples you can change.</p>
          </template>
          <template v-else>
            <div class="list-title">
              <strong>{{ visible.length }} {{ visible.length === 1 ? "space" : "spaces" }}</strong>
              <button v-if="index === 4" :disabled="!pending.length" :aria-pressed="pendingOnly" @click="filterRooms">{{ pendingOnly ? "Show all" : "Needs work · " + pending.length }}</button>
            </div>
            <div class="list" aria-label="Select a space">
              <button v-for="room in visible" :key="room.id" :aria-pressed="room.id === selected" @click="choose(room.id)">
                <i v-if="operating" :data-state="room.status"></i>
                {{ index === 1 ? room.id : label(room) }}
                <span v-if="operating" class="room-status">{{ room.id }} · {{ room.status }}</span>
              </button>
            </div>
            <p class="reference" aria-live="polite">{{ selected }} · {{ current.source }} on the PDF</p>
            <template v-if="index === 1">
              <p class="note">Select a region here or on the plan. Check the original with “Source only” before accepting the split.</p>
            </template>
            <div v-else class="fields" :key="selected">
              <div v-if="index === 4 && !editing" class="wide summary">
                <div><strong>{{ label(current) }}</strong><button @click="editing = true">Edit details</button></div>
                <p>{{ current.type }} · {{ current.area ? current.area + " m²" : "Area unknown" }}</p>
              </div>
              <template v-else>
              <label class="wide">Room name<input v-model="current.name" maxlength="32" @blur="normalizeName" @keydown.enter="$event.target.blur()" /></label>
              <label>Type<select v-model="current.type"><option v-for="type in types" :key="type">{{ type }}</option></select></label>
              <label>Area (m²)<input type="number" :value="current.area" min="0.01" step="any" placeholder="Unknown" @change="setArea" /></label>
              <p v-if="!operating" class="wide note">No scale on the PDF. Enter a known area manually.</p>
              <button class="wide" v-if="index === 4" @click="editing = false">Done editing</button>
              </template>
              <template v-if="operating">
                <label class="wide">Operating status<select :value="current.status" @change="setStatus($event.target.value)"><option v-for="(_, state) in actions" :key="state">{{ state }}</option></select></label>
                <p class="wide task" role="status" :data-state="current.status">{{ current.status === "Turnover" && current.type !== "Guest room" ? "Housekeeping · Clean surfaces and restock supplies." : actions[current.status] }}</p>
              </template>
            </div>
          </template>
          <div v-if="error" role="alert">{{ error }} <button @click="openPlan">Reload sample</button></div>
        </section>
      </div>
    </div>
    <div class="demo-dock" v-show="dockVisible">
      <nav class="controls" aria-label="Demo controls">
        <button type="button" :disabled="!index || !!busy" @click="emit('back')">Back</button>
        <button v-if="index < 4" type="button" class="primary" :disabled="!!busy || !!error" @click="advance()">
          {{ busy ? "Processing…" : nextText[index] }}
        </button>
        <button v-else-if="embedded" type="button" class="primary" @click="emit('finish')">Finish demo</button>
        <RouterLink v-else class="primary" to="/">Finish demo</RouterLink>
        <button type="button" :disabled="index === 4 || !!busy || !!error" @click="advance(true)">Skip</button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.hotel {
  --line:#dce1ec; --ink:#121629; --muted:#555f76; --indigo:#4656bd; --ice:#f3f5fa;
  background:var(--ice); min-height:100svh; color:var(--ink);
  font: 14px/1.45 Inter,"Segoe UI",sans-serif;
}
header,.top,.toolbar,.caption,.list-title,footer,dl div,.controls,.brand,li,ol,.list button {
  display:flex; align-items:center; justify-content:space-between; gap:10px;
}
header { background:white; padding:0 4vw; height:62px; border-bottom:1px solid var(--line); }
header span { margin-right:auto; padding-left:16px; border-left:1px solid var(--line); margin-left:8px; }
.demo-wrap { width:min(92%,1330px); margin:auto; padding:30px 0 calc(92px + env(safe-area-inset-bottom)); min-height:100svh; }
a,button { color:inherit; font:inherit; font-weight:600; text-decoration:none; cursor:pointer; }
.brand { font-size:19px; font-weight:750; letter-spacing:-.05em; }
.brand i { width:20px; height:20px; background:var(--indigo); border-radius:6px; box-shadow:inset -6px -6px #8996f0; }
p,dt,header span,footer,.caption {color:var(--muted)}
.property-heading,.step-heading { font-weight:650; letter-spacing:-.045em; line-height:1.12; }
.property-heading { font-size:clamp(26px,2.4vw,38px); }
.property-heading span {color:var(--muted); font-weight:400}
.step-heading { font-size:28px; margin:5px 0 9px; }
strong,dd,b { font-weight:650; }
ol {list-style:none; padding:0; gap:5px; margin:21px 0;}
li { flex:1; justify-content:flex-start; font-size:13px; font-weight:600; color:var(--muted); border-bottom:3px solid var(--line); padding:0 0 10px; }
b { border-radius:50%; background:#e4e8f2; display:grid; place-items:center; width:24px; height:24px; }
li[aria-current],li.done {color:var(--indigo);border-color:currentColor}
li[aria-current] b {background:var(--indigo);color:white}
.desk { scroll-margin-top:12px; display:grid; grid-template-columns:minmax(0,1fr) clamp(365px,32%,420px); gap:20px; align-items:start; }
.drawing,.inspector { background:white; border-radius:20px; border:1px solid var(--line); overflow:hidden; box-shadow:0 5px 20px #20295706; }
.drawing { position:sticky; top:12px; }
.toolbar,.caption { padding:0 21px; min-height:58px; }
.caption,footer,.top p,header span,.note {font-size:13px}
.caption {min-height:44px}
.toolbar a,footer a,.toolbar button,.list-title button {color:var(--indigo)}
.board {
  display:grid; place-items:center; position:relative; padding:22px;
  height:clamp(375px,calc(100svh - 350px),680px);
  background:radial-gradient(#cbd2e1 .8px,transparent 1px) 0 0/14px 14px,#e9edf5;
  border-block:1px solid var(--line);
}
svg {display:block; position:absolute; inset:4%; width:92%; height:92%; filter:drop-shadow(0 4px 6px #19274414)}
.loading {position:absolute; padding:20px; background:white; border-radius:12px; display:grid; gap:12px; justify-items:center}
progress {accent-color:var(--indigo)}
.region {cursor:pointer}
[data-state] {--tone:var(--indigo)}
[data-state="Ready"] {--tone:#00776b}
[data-state="Turnover"],[data-state="Inspect"] {--tone:#a85512}
[data-state="Maintenance"] {--tone:#ac3355}
.region path {fill:var(--tone);fill-opacity:.15}
.region rect {fill:white;stroke:var(--tone);stroke-width:2}
.region text {font-size:20px;font-weight:700;text-anchor:middle;fill:var(--ink)}
.region .state {font-size:24px; fill:var(--tone)}
.chosen path,.region:hover path {fill-opacity:.36}
.chosen rect {fill:var(--tone);stroke:white;stroke-width:3}
.chosen text,.chosen .state {fill:white}
.dim {visibility:hidden}
.map-id {display:none}
.summary div {display:flex;align-items:center;justify-content:space-between;gap:8px}
.summary strong {font-size:18px;overflow-wrap:anywhere}
.summary button {flex-shrink:0}
.room-status {display:none;color:var(--muted);font-weight:400;font-size:12px}
.list button {max-width:100%}
.region .map-name {font-size:27px}
.inspector {padding:clamp(20px,2vw,30px); min-height:480px;display:flex;flex-direction:column}
.kicker,.reference {font:600 12px/1.5 Consolas,monospace;color:var(--indigo)}
.kicker {letter-spacing:.1em;text-transform:uppercase}
dl {margin:24px 0 16px}
dl div,.list-title {border-top:1px solid var(--line);padding:13px 0}
.list-title {margin-top:16px;padding:8px 0;min-height:46px}
.list {display:flex;gap:6px;flex-wrap:wrap}
button,.primary,input,select {border:1px solid var(--line);border-radius:10px;background:white;min-height:42px;padding:0 12px}
button:hover:not(:disabled),button[aria-pressed=true] {color:var(--indigo);background:#edf0ff;border-color:var(--indigo)}
button:disabled {opacity:.46;cursor:default}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible {outline:3px solid #3f4fa3;outline-offset:3px}
.list button,.list-title button {min-height:36px;font-size:13px;padding:5px 10px;gap:6px;overflow-wrap:anywhere}
.list i {width:8px;height:8px;border-radius:50%;background:var(--tone);flex-shrink:0}
.reference {margin:15px 0 10px}
.fields {display:grid;grid-template-columns:1.3fr 1fr;gap:10px}
.wide {grid-column:1/-1}
label {font-size:13px;font-weight:600;min-width:0}
input,select {font:400 15px "Segoe UI",sans-serif;width:100%;margin-top:4px;color:var(--ink)}
.task {border-left:3px solid var(--tone);padding-left:10px;font-size:13px}
.demo-dock {
  position:fixed;
  inset:auto 0 0;
  z-index:12;
  background:#fff;
  border-top:1px solid var(--line);
  padding:10px 4vw calc(10px + env(safe-area-inset-bottom));
}
.controls {
  display:grid;
  grid-template-columns:72px minmax(0,220px) 72px;
  justify-content:center;
  gap:10px;
  font-size:14px;
}
.controls > * { min-height:44px; }
.controls button:active:not(:disabled) { filter:brightness(.93); }

.primary {flex:1;display:grid;place-items:center;text-align:center;background:var(--indigo);color:white;border-color:var(--indigo)}
.controls button.primary:hover:not(:disabled),a.primary:hover {background:#334197;color:white}
[role=alert] {color:#963038;margin-top:14px}
footer {padding:20px 0}
@media(max-width:900px) {
  .desk {grid-template-columns:1fr}
  .drawing {position:static}
  .board {height:min(67vw,495px)}
  .inspector {min-height:0}
  .top {display:block}
  .top p {margin-top:6px}
}
@media(max-width:560px) {
  .room-status {display:inline}
  .list button:has(.room-status) {flex-direction:column;gap:0;align-items:start}
  .list button:has(.room-status) i {display:none}
  .region .map-name,.region .state {display:none}
  .region .map-id {display:block;font-size:43px}
  header {height:52px}
  header span {display:none}
  .demo-wrap {padding-top:20px}
  ol {margin:14px 0}
  li {flex-direction:column;gap:4px;font-size:12px;padding-bottom:6px}
  .toolbar,.caption {min-height:48px;padding:0 12px;font-size:13px}
  .caption {font-size:12px;min-height:36px}
  .toolbar button {min-height:38px}
  .desk {gap:12px}
  .inspector {padding:17px}
  .step-heading {font-size:24px}
  .controls {gap:5px;font-size:13px}
  .controls>* {padding:0 8px;min-height:44px}
  .list button {min-height:42px}
  input,select {font-size:16px}
  footer {font-size:11px}
}
</style>
