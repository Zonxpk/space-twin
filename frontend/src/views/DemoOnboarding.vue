<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { onBeforeRouteUpdate } from "vue-router";
import HotelDemo from "../components/HotelDemo.vue";
import SpartialCanvas from "../components/SpartialCanvas.vue";

const steps = [
  { id: "pdf", label: "Floorplan", eyebrow: "01 · Floorplan", title: "Start with the plan you already have.", body: "The original PDF stays recognizable while Space Twin finds the floor inside the sheet.", status: "Reading floorplan.pdf" },
  { id: "crop", label: "Isolate", eyebrow: "02 · Isolate", title: "The drawing resolves into usable space.", body: "The working floor is isolated so room geometry and coordinates stay attached to the right place.", status: "Floor area isolated" },
  { id: "labels", label: "Label", eyebrow: "03 · Label", title: "Names land where the spaces are.", body: "Spaces become addressable on the canvas itself, so the useful interface is the floor.", status: "Spaces labeled" },
  { id: "live", label: "Connect", eyebrow: "04 · Connect", title: "Operational data moves onto the map.", body: "Connected status becomes map ink while the rest of the floor keeps its context.", status: "Operational signals connected" },
  { id: "ready", label: "Twin ready", eyebrow: "05 · Twin ready", title: "The floor becomes an operating surface.", body: "Explore the sample Space Twin for Riverside Workspace, Level 03, on the interactive canvas.", status: "Twin ready" },
];

const activeIndex = ref(0);
onBeforeRouteUpdate((to, from) => {
  if (to.query.tour !== from.query.tour) activeIndex.value = 0;
});
const stepHeading = ref(null);
const reducedMotion = ref(false);
const sampleSpaces = [
  { id: "L3-07", name: "Project room", detail: "L3-07 · 6 people · live" },
  { id: "L3-10", name: "Ops room", detail: "L3-10 · operational attention" },
  { id: "L3-12", name: "Workshop", detail: "L3-12 · connected workspace" },
];
const selectedSpace = ref(sampleSpaces[0]);
const activeStep = computed(() => steps[activeIndex.value]);
let motionQuery;

function focusStepHeading() { nextTick(() => stepHeading.value?.focus()); }
function goNext() { activeIndex.value = Math.min(activeIndex.value + 1, steps.length - 1); focusStepHeading(); }
function goBack() { activeIndex.value = Math.max(activeIndex.value - 1, 0); focusStepHeading(); }
function skipToReady() { activeIndex.value = steps.length - 1; focusStepHeading(); }
function selectSpace(space) { selectedSpace.value = space; }
function syncMotionPreference(event) { reducedMotion.value = event.matches; }

onMounted(() => {
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener?.("change", syncMotionPreference);
});
onBeforeUnmount(() => motionQuery?.removeEventListener?.("change", syncMotionPreference));
</script>

<template>
  <HotelDemo v-if="$route.query.tour !== 'office'" :steps="steps" :index="activeIndex"
    @next="goNext" @back="goBack" @skip="skipToReady" />
  <div v-else class="demo-page" :class="{ 'reduced-motion': reducedMotion }">
    <header class="demo-header">
      <RouterLink class="demo-brand" to="/" aria-label="Space Twin home"><span aria-hidden="true" class="demo-mark"></span>Space Twin</RouterLink>
      <p class="demo-label">Guided demo</p>
      <RouterLink class="back-link" to="/">Back to landing</RouterLink>
    </header>
    <main class="demo-main">
      <section class="step-panel" aria-labelledby="demo-title">
        <p class="eyebrow">Space Twin · Floorplan to operational twin</p>
        <h1 id="demo-title">See a floor become a twin.</h1>
        <nav class="progress" aria-label="Demo progress">
          <ol>
            <!-- The current item renders aria-current="step" through the binding below. -->
            <li v-for="(step, index) in steps" :key="step.id" :class="{ current: index === activeIndex }" :aria-current="index === activeIndex ? 'step' : undefined">
              <span class="progress-number">{{ String(index + 1).padStart(2, '0') }}</span><span>{{ step.label }}</span>
            </li>
          </ol>
          <p>Step {{ activeIndex + 1 }} of 5</p>
        </nav>
        <div class="step-copy" aria-live="polite" aria-labelledby="current-step-title">
          <p class="eyebrow">{{ activeStep.eyebrow }}</p>
          <h2 id="current-step-title" ref="stepHeading" tabindex="-1">{{ activeStep.title }}</h2>
          <p class="step-body">{{ activeStep.body }}</p>
          <p class="step-status"><span aria-hidden="true"></span>{{ activeStep.status }}</p>
        </div>
        <div class="controls">
          <button class="control secondary" type="button" :disabled="activeIndex === 0" @click="goBack">Back</button>
          <button v-if="activeIndex < steps.length - 1" class="control primary" type="button" @click="goNext">Next</button>
          <RouterLink v-else class="control primary" to="/">Back to Space Twin</RouterLink>
          <button v-if="activeIndex < steps.length - 1" class="skip" type="button" @click="skipToReady">Skip</button>
        </div>
      </section>
      <section class="canvas-panel" aria-labelledby="canvas-title">
        <div class="canvas-heading"><p class="eyebrow">Interactive sample</p><h2 id="canvas-title">Riverside Workspace <span>/ Level 03</span></h2></div>
        <div class="canvas-frame"><SpartialCanvas :mode="activeStep.id" :interactive="activeStep.id === 'ready'" :selected-space="selectedSpace.id" /></div>
        <div v-if="activeStep.id === 'ready'" class="sample-controls" aria-label="Sample spaces">
          <p class="sample-label">Select a sample space</p>
          <div class="space-actions">
            <button v-for="space in sampleSpaces" :key="space.id" type="button" :aria-pressed="space.id === selectedSpace.id" :aria-current="space.id === selectedSpace.id ? 'true' : undefined" @click="selectSpace(space)">{{ space.name }} <span>{{ space.id }}</span></button>
          </div>
          <p class="sample-detail" role="status" aria-live="polite" aria-atomic="true"><strong>{{ selectedSpace.name }}</strong> · {{ selectedSpace.detail }}</p>
        </div>
        <p class="canvas-note">The sample twin keeps the floor and its operational context together.</p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.demo-page{min-height:100vh;background:#f8fafc;color:#171a21;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.demo-header{display:flex;align-items:center;gap:24px;max-width:1240px;margin:auto;padding:28px 36px;border-bottom:1px solid #e2e7ee}.demo-brand,.back-link{color:#171a21;text-decoration:none}.demo-brand{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:760}.demo-mark{width:16px;height:16px;border-radius:5px;background:linear-gradient(145deg,#6679e5,#8b82df)}.demo-label{margin:0;color:#657386;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.back-link{margin-left:auto;color:#52657a;font-size:12px}.demo-main{display:grid;grid-template-columns:minmax(280px,.72fr) minmax(420px,1.28fr);gap:clamp(36px,7vw,112px);max-width:1240px;margin:auto;padding:clamp(48px,8vw,104px) 36px}.step-panel{display:flex;flex-direction:column;justify-content:center;min-height:560px}.eyebrow{margin:0 0 14px;color:#4a5aa8;font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase}.step-panel>h1{max-width:480px;margin:0 0 42px;font-size:clamp(38px,5vw,66px);line-height:.98;letter-spacing:-.065em;font-weight:650}.progress{display:flex;align-items:end;justify-content:space-between;padding-bottom:20px;border-bottom:1px solid #dce3eb}.progress ol{display:flex;flex-wrap:wrap;gap:7px;margin:0;padding:0;list-style:none}.progress li{display:flex;align-items:center;gap:5px;color:#64748b;font-size:10px}.progress li.current{color:#171a21;font-weight:700}.progress-number{display:grid;place-items:center;width:22px;height:22px;border:1px solid #94a3b8;border-radius:50%;font-size:8px}.progress li.current .progress-number{border-color:#4a5aa8;background:#4a5aa8;color:#fff}.progress>p{margin:0;color:#657386;font-size:11px;white-space:nowrap}.step-copy{padding:42px 0 28px}.step-copy h2{max-width:470px;margin:0 0 16px;font-size:clamp(26px,3vw,42px);line-height:1.06;letter-spacing:-.045em;font-weight:650}.step-copy h2:focus{outline:2px solid #3f4fa3;outline-offset:8px}.step-body{max-width:440px;margin:0;color:#52657a;font-size:15px;line-height:1.7}.step-status{display:flex;align-items:center;gap:8px;margin:24px 0 0;color:#52657a;font-size:11px;font-weight:650}.step-status span{width:7px;height:7px;border-radius:50%;background:#4a5aa8}.controls{display:flex;align-items:center;gap:10px;margin-top:auto}.control,.skip{min-height:44px;padding:0 18px;border:1px solid transparent;border-radius:5px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;text-decoration:none}.control{display:inline-flex;align-items:center;justify-content:center}.primary{background:#252b50;color:#fff}.secondary{border-color:#cbd5df;background:transparent;color:#334155}.control:disabled{cursor:not-allowed;opacity:.4}.skip{margin-left:4px;background:transparent;color:#657386}.canvas-panel{min-width:0;padding-top:36px}.canvas-heading{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:14px}.canvas-heading .eyebrow{margin:0}.canvas-heading h2{margin:0;font-size:12px;font-weight:700}.canvas-heading h2 span{color:#64748b;font-weight:500}.canvas-frame{height:min(58vw,650px);min-height:430px;border:1px solid #d5dde7;border-radius:8px;background:#111318;box-shadow:0 24px 60px rgba(30,41,59,.12);overflow:hidden}.sample-controls{margin-top:16px}.sample-label{margin:0 0 8px;color:#52657a;font-size:11px;font-weight:700}.space-actions{display:flex;flex-wrap:wrap;gap:8px}.space-actions button{min-height:44px;padding:0 12px;border:1px solid #aeb9c7;border-radius:5px;background:#fff;color:#334155;font:inherit;font-size:11px;font-weight:700;cursor:pointer}.space-actions button span{color:#64748b;font-weight:500}.space-actions button[aria-pressed="true"]{border-color:#4a5aa8;background:#eef0ff;color:#293667}.space-actions button:focus-visible{outline:3px solid #3f4fa3;outline-offset:3px}.sample-detail{margin:10px 0 0;color:#52657a;font-size:11px;line-height:1.5}.sample-detail strong{color:#293667}.canvas-note{margin:12px 0 0;color:#657386;font-size:11px}.control:focus-visible,.skip:focus-visible,.back-link:focus-visible,.demo-brand:focus-visible{outline:3px solid #3f4fa3;outline-offset:3px}@media(max-width:860px){.demo-header{padding:22px 20px}.demo-main{display:block;padding:42px 20px}.step-panel{min-height:0}.step-panel>h1{margin-bottom:30px}.canvas-panel{padding-top:54px}.canvas-frame{height:70vw;min-height:340px}}@media(max-width:520px){.demo-label{display:none}.progress{align-items:flex-start;gap:16px;flex-direction:column}.progress ol{gap:5px}.progress li:not(.current){display:none}.canvas-heading{display:block}.canvas-heading h2{margin-top:8px}.canvas-frame{height:92vw;min-height:300px}.controls{flex-wrap:wrap}.space-actions{display:grid;grid-template-columns:1fr}.space-actions button{text-align:left}}
@media(prefers-reduced-motion:reduce){.demo-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style>
