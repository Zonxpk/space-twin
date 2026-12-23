<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import SiteFooter from "../components/SiteFooter.vue";
import PlanFigure from "../components/PlanFigure.vue";
import DetailedFloorplanMock from "../components/DetailedFloorplanMock.vue";
import Hero from "../components/Hero.vue";

const demoSteps = [
  {
    id: "pdf",
    kicker: "01 · Floorplan",
    title: "Start with the plan you already have.",
    body: "The original PDF stays recognizable. Before anything becomes interactive, Space Twin finds the floor inside the sheet.",
    status: "Reading floorplan.pdf",
  },
  {
    id: "crop",
    kicker: "02 · Isolate",
    title: "The drawing resolves into usable space.",
    body: "Sheet furniture recedes. The working floor is isolated so room geometry and coordinates stay attached to the right place.",
    status: "Floor area isolated",
  },
  {
    id: "labels",
    kicker: "03 · Label",
    title: "Names land where the spaces are.",
    body: "Spaces become addressable on the canvas itself. The useful interface is the floor, not a list that has to be reconciled later.",
    status: "Spaces labeled",
  },
  {
    id: "live",
    kicker: "04 · Connect",
    title: "Operational data moves onto the map.",
    body: "Selected space stays bright while the rest of the floor keeps context. Connected status becomes map ink instead of another detached dashboard.",
    status: "Operational signals connected",
  },
  {
    id: "ready",
    kicker: "05 · Twin",
    title: "The floor becomes an operating surface.",
    body: "One shared object answers what a space is, where it is, and what is happening there now — without redrawing the building.",
    status: "Twin ready",
  },
];

const accessOpen = ref(false);
const email = ref("");
const company = ref("");
const submitted = ref(false);
const activeDemo = ref("pdf");
const reducedMotion = ref(false);
const beatDir = ref(1);

const activeStep = computed(() => demoSteps.find((step) => step.id === activeDemo.value) ?? demoSteps[0]);
const activeIndex = computed(() => demoSteps.findIndex((step) => step.id === activeDemo.value));

let stepObserver;
let motionQuery;
let theaterQuery;
let pinFrame = 0;
let lastPinIndex = 0;

const THEATER_NARROW = "(max-width: 980px)";

function onWhitelist() {
  if (!email.value.includes("@")) return;
  submitted.value = true;
}

function openAccess() {
  accessOpen.value = true;
}

function closeAccess() {
  accessOpen.value = false;
}

function watchDemo() {
  activeDemo.value = reducedMotion.value ? "ready" : "pdf";
  document.querySelector("#product-theater")?.scrollIntoView({
    behavior: reducedMotion.value ? "auto" : "smooth",
    block: "start",
  });
}

function setMotionPreference(event) {
  reducedMotion.value = event.matches;
  if (event.matches) {
    activeDemo.value = "ready";
    teardownTheaterScroll();
  } else {
    observeDemoSteps();
  }
}

function onKeydown(event) {
  if (event.key === "Escape" && accessOpen.value) closeAccess();
}

function teardownTheaterScroll() {
  stepObserver?.disconnect();
  window.removeEventListener("scroll", schedulePinSync);
  window.removeEventListener("resize", schedulePinSync);
  if (pinFrame) {
    window.cancelAnimationFrame(pinFrame);
    pinFrame = 0;
  }
  beatDir.value = 1;
  lastPinIndex = 0;
}

function syncPinnedBeats() {
  const pin = document.querySelector(".theater-pin");
  if (!pin || reducedMotion.value || !window.matchMedia(THEATER_NARROW).matches) {
    return;
  }

  const range = Math.max(1, pin.offsetHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / range));
  const stepIndex = Math.min(demoSteps.length - 1, Math.round(progress * (demoSteps.length - 1)));

  beatDir.value = stepIndex >= lastPinIndex ? 1 : -1;
  lastPinIndex = stepIndex;
  activeDemo.value = demoSteps[stepIndex].id;
}

function schedulePinSync() {
  if (pinFrame) return;
  pinFrame = window.requestAnimationFrame(() => {
    pinFrame = 0;
    syncPinnedBeats();
  });
}

function observeDemoSteps() {
  teardownTheaterScroll();
  if (reducedMotion.value) return;

  nextTick(() => {
    if (reducedMotion.value) return;

    if (window.matchMedia(THEATER_NARROW).matches) {
      window.addEventListener("scroll", schedulePinSync, { passive: true });
      window.addEventListener("resize", schedulePinSync, { passive: true });
      syncPinnedBeats();
      return;
    }

    stepObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target?.dataset?.demoStep) {
          activeDemo.value = visible.target.dataset.demoStep;
        }
      },
      {
        rootMargin: "-18% 0px -42% 0px",
        threshold: [0.25, 0.45, 0.65],
      },
    );

    document.querySelectorAll(".demo-beats [data-demo-step]").forEach((beat) => stepObserver.observe(beat));
  });
}

onMounted(() => {
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener?.("change", setMotionPreference);

  theaterQuery = window.matchMedia(THEATER_NARROW);
  theaterQuery.addEventListener?.("change", observeDemoSteps);

  if (reducedMotion.value) {
    activeDemo.value = "ready";
  } else {
    observeDemoSteps();
  }

  window.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  teardownTheaterScroll();
  motionQuery?.removeEventListener?.("change", setMotionPreference);
  theaterQuery?.removeEventListener?.("change", observeDemoSteps);
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div class="page">
    <nav class="bar" aria-label="Primary navigation">
      <a class="brand" href="#top" aria-label="Space Twin home">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>Space Twin</span>
      </a>
      <div class="nav-actions">
        <button class="nav-link" type="button" @click="watchDemo">Demo</button>
        <button class="solid compact" type="button" @click="openAccess">Request access</button>
      </div>
    </nav>

    <main>
      <Hero @watch="watchDemo" />

      <section
        id="product-theater"
        class="theater"
        aria-label="Scripted product demo showing a PDF becoming a live Space Twin"
      >
        <div class="theater-intro">
          <p class="eyebrow">Scripted product demo</p>
          <h2>A drawing becomes an operating surface.</h2>
          <p class="theater-hint desktop-hint">Scroll the story. The product does the explaining.</p>
          <p class="theater-hint mobile-hint">Scroll down. Each beat fades in place.</p>
        </div>

        <div class="theater-pin">
        <div class="theater-grid">
          <div class="stage-column">
            <div class="sticky-stage">
              <figure class="product-stage" :class="`state-${activeDemo}`" :data-state="activeDemo">
                <div class="stage-glow" aria-hidden="true"></div>
                <div class="product-window">
                  <div class="window-bar">
                    <div class="window-brand">
                      <span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                      <strong>Space Twin</strong>
                    </div>
                    <div class="demo-status">
                      <span class="status-dot" aria-hidden="true"></span>
                      {{ activeStep.status }}
                    </div>
                  </div>

                  <div class="shot-wrap">
                    <DetailedFloorplanMock class="product-shot" :mode="activeDemo" compact presentation="demo" />
                  </div>

                  <div class="stage-progress" aria-hidden="true">
                    <span
                      v-for="(step, index) in demoSteps"
                      :key="step.id"
                      :class="{ done: index <= activeIndex }"
                    ></span>
                  </div>
                  <div class="stage-sequence" aria-hidden="true">
                    <span
                      v-for="(step, index) in demoSteps"
                      :key="`sequence-${step.id}`"
                      :class="{ active: index === activeIndex, done: index < activeIndex }"
                    >
                      {{ step.id === 'pdf' ? 'Floorplan' : step.id === 'crop' ? 'Isolate' : step.id === 'labels' ? 'Label' : step.id === 'live' ? 'Connect' : 'Twin' }}
                    </span>
                  </div>
                </div>
                <figcaption class="sr-only">
                  Scripted product demo. The sequence progresses from source floorplan to isolated geometry, structured spaces,
                  connected operational signals, and a ready operational twin. There is no editable AI prompt or chat input.
                </figcaption>
              </figure>
            </div>
          </div>

          <div class="demo-beats-viewport">
          <ol class="demo-beats" aria-label="Demo sequence">
            <li
              v-for="step in demoSteps"
              :key="step.id"
              class="demo-beat"
              :class="{ active: activeDemo === step.id }"
              :data-demo-step="step.id"
              :aria-current="activeDemo === step.id ? 'step' : undefined"
            >
              <div class="beat-copy">
                <p>{{ step.kicker }}</p>
                <h3>{{ step.title }}</h3>
                <span>{{ step.body }}</span>
              </div>
            </li>
          </ol>
          <div class="mobile-beat" aria-hidden="true">
            <Transition :name="beatDir >= 0 ? 'dial-fwd' : 'dial-back'" mode="out-in">
              <div :key="activeStep.id" class="beat-copy">
                <p>{{ activeStep.kicker }}</p>
                <h3>{{ activeStep.title }}</h3>
                <span>{{ activeStep.body }}</span>
              </div>
            </Transition>
          </div>
          </div>
        </div>
        </div>
      </section>

      <section class="story story-full" id="workspace">
        <div class="story-heading">
          <p class="eyebrow">One workspace</p>
          <h2>One floor. One operational twin.</h2>
          <p>
            Stop translating between a PDF, a spreadsheet, and somebody’s memory of the building. The canvas becomes the
            common object: geometry, names, occupancy, and selection all stay on the floor.
          </p>
        </div>
        <div class="wide-product">
          <div class="wide-shot">
            <DetailedFloorplanMock mode="ready" />
          </div>
          <div class="wide-caption">
            <span>The canvas is the product.</span>
            <span>Structure stays visible. Operational context sits on top.</span>
          </div>
        </div>
      </section>

      <section class="teams" id="teams">
        <div class="teams-copy">
          <p class="eyebrow">Invite-only preview</p>
          <h2>Built for operators. Ready for teams.</h2>
          <p>
            Retail operations, facilities, and property teams can work from the same spatial object instead of
            reconciling parallel records. Secondary readers can watch; the operator keeps the floor at the center.
          </p>
        </div>
        <div class="role-rail" aria-label="Intended Space Twin users">
          <div><span>01</span><strong>Operations</strong><p>See named spaces, availability, and current status directly on the floor.</p></div>
          <div><span>02</span><strong>Facilities</strong><p>Walk the drawing the crew already understands, with current state attached.</p></div>
          <div><span>03</span><strong>Property teams</strong><p>Turn existing documents into structured spatial context for the rest of the stack.</p></div>
        </div>
      </section>

      <section class="final-cta" id="access">
        <div class="orbital-plan" aria-hidden="true">
          <PlanFigure tone="vacant" />
        </div>
        <div class="final-copy">
          <p class="eyebrow">Space Twin</p>
          <h2>Make the floor operational.</h2>
          <p>Bring the plan you already have. Request a seat with your work email and the property you run.</p>
          <button class="solid large" type="button" @click="openAccess">Request access</button>
        </div>
      </section>
    </main>

    <SiteFooter />

    <aside v-if="accessOpen" class="sheet" role="dialog" aria-modal="true" aria-labelledby="access-title" @click.self="closeAccess">
      <div class="card">
        <button class="close" type="button" aria-label="Close access request" @click="closeAccess">×</button>
        <p class="eyebrow">Invite-only preview</p>
        <h2 id="access-title">Bring us a floorplan.</h2>
        <p>Request access with a work email and the property you operate. The conversion engine is not exposed on this public page.</p>
        <form v-if="!submitted" @submit.prevent="onWhitelist">
          <label>
            <span>Work email</span>
            <input v-model="email" type="email" required autocomplete="email" placeholder="you@company.com" />
          </label>
          <label>
            <span>Property</span>
            <input v-model="company" type="text" autocomplete="organization" placeholder="Property or portfolio" />
          </label>
          <button class="solid large" type="submit">Join the whitelist</button>
        </form>
        <div v-else class="success" role="status">
          <span aria-hidden="true">✓</span>
          <p><strong>You’re on the list.</strong><br />We recorded {{ email }}.</p>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.page {
  --paper: var(--st-paper, #ffffff);
  --soft: var(--st-soft, #f5f5f7);
  --soft-2: var(--st-soft-2, #ececf0);
  --ink: var(--st-ink, #0b0b0f);
  --muted: var(--st-muted, #6e6e73);
  --quiet: var(--st-quiet, #8a8a91);
  --hairline: var(--st-hairline, rgba(20, 20, 24, 0.1));
  --stage: #0c0d10;
  --stage-ink: #f5f5f7;
  --signal: #5e6ad2;
  min-height: 100vh;
  overflow-x: clip;
  background: var(--paper);
  color: var(--ink);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.page :deep(*)::selection {
  background: #16161b;
  color: #fff;
}

.bar {
  position: absolute;
  z-index: 20;
  top: 0;
  left: 50%;
  display: flex;
  width: min(1380px, 100%);
  transform: translateX(-50%);
  align-items: center;
  justify-content: space-between;
  padding: 22px 34px;
}

.brand,
.nav-actions,
.window-brand,
.window-dots,
.demo-status,
.signal-line,
.wide-caption {
  display: flex;
  align-items: center;
}

.brand {
  gap: 10px;
  color: inherit;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.025em;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 18px;
  height: 18px;
  grid-template-columns: repeat(2, 1fr);
  gap: 2px;
  transform: rotate(8deg);
}

.brand-mark i {
  display: block;
  border-radius: 2px;
  background: #111216;
}

.brand-mark i:first-child {
  grid-row: 1 / span 2;
}

.nav-actions {
  gap: 8px;
}

.nav-link,
.watch,
.solid,
.close {
  border: 0;
  font: inherit;
  cursor: pointer;
}

.nav-link,
.watch {
  background: transparent;
  color: var(--muted);
}

.nav-link {
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 550;
}

.solid {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  background: #111216;
  color: #fff;
  font-weight: 620;
  letter-spacing: -0.015em;
  text-decoration: none;
  transition: transform 180ms ease, background 180ms ease;
}

.solid:hover {
  background: #27282d;
  transform: translateY(-1px);
}

.solid.compact {
  min-height: 36px;
  padding: 0 15px;
  font-size: 13px;
}

.solid.large {
  min-height: 50px;
  padding-inline: 24px;
}

.solid:focus-visible,
.nav-link:focus-visible,
.watch:focus-visible,
.brand:focus-visible,
.close:focus-visible,
input:focus-visible {
  outline: 3px solid rgba(17, 18, 22, 0.3);
  outline-offset: 3px;
}

.eyebrow {
  margin: 0 0 18px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 620;
  letter-spacing: 0.055em;
  text-transform: uppercase;
}

.watch {
  min-height: 44px;
  padding: 0 16px;
  font-weight: 570;
}

.watch span {
  display: inline-block;
  margin-left: 8px;
  transition: transform 180ms ease;
}

.watch:hover span {
  transform: translateY(3px);
}

.source-card,
.twin-card {
  position: absolute;
  z-index: 2;
  display: grid;
  min-width: 138px;
  padding: 12px 13px;
  grid-template-columns: 1fr auto;
  gap: 2px 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  background: rgba(13, 14, 18, 0.78);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.2);
  color: #f4f4f6;
  text-align: left;
  backdrop-filter: blur(18px);
}

.source-card {
  top: 8%;
  left: 3%;
}

.twin-card {
  right: 3%;
  bottom: 7%;
}

.source-card small,
.twin-card small {
  grid-column: 1 / -1;
  color: #8c8e97;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.source-card strong,
.twin-card strong {
  font-size: 11px;
  font-weight: 620;
}

.source-card em,
.twin-card em {
  align-self: center;
  color: #aab0ff;
  font-size: 9px;
  font-style: normal;
}

.theater {
  position: relative;
  padding: 230px max(28px, calc((100vw - 1440px) / 2)) 120px;
  background: #f5f5f7;
}

.theater::before {
  position: absolute;
  inset: 0 0 auto;
  height: 260px;
  background: linear-gradient(#fff, rgba(255, 255, 255, 0));
  content: "";
  pointer-events: none;
}

.theater-intro {
  position: relative;
  z-index: 1;
  max-width: 860px;
  margin-bottom: 70px;
}

.theater-intro h2,
.story-heading h2,
.teams h2,
.final-copy h2 {
  margin: 0;
  font-size: clamp(48px, 6.6vw, 96px);
  font-weight: 620;
  letter-spacing: -0.065em;
  line-height: 0.94;
}

.theater-hint {
  margin: 24px 0 0;
  color: var(--muted);
  font-size: 20px;
}

.theater-hint.mobile-hint {
  display: none;
}

.theater-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 0.72fr);
  gap: clamp(48px, 7vw, 110px);
}

.stage-column {
  position: relative;
}

.sticky-stage {
  position: sticky;
  top: max(34px, calc((100vh - min(68vw, 760px)) / 2));
}

.product-stage {
  position: relative;
  margin: 0;
  perspective: 1400px;
}

.stage-glow {
  position: absolute;
  inset: 16% 7% -3%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(110, 112, 130, 0.22), rgba(110, 112, 130, 0));
  filter: blur(48px);
  opacity: 0.85;
}

.product-window {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(12, 13, 16, 0.16);
  border-radius: 26px;
  background: var(--stage);
  box-shadow: 0 44px 100px rgba(20, 20, 28, 0.16), 0 8px 30px rgba(20, 20, 28, 0.08);
  transform: rotateX(0.8deg) translateZ(0);
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 700ms ease;
}

.state-ready .product-window {
  box-shadow: 0 54px 130px rgba(20, 20, 28, 0.2), 0 10px 34px rgba(20, 20, 28, 0.08);
  transform: rotateX(0deg) scale(1.012) translateZ(0);
}

.window-bar {
  display: flex;
  min-height: 48px;
  padding: 0 15px;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  color: #a6a7ad;
  font-size: 11px;
}

.window-brand {
  gap: 10px;
}

.window-brand strong {
  color: #ececf0;
  font-size: 11px;
  font-weight: 550;
}

.window-dots {
  gap: 5px;
}

.window-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #37383e;
}

.demo-status {
  gap: 7px;
  font-variant-numeric: tabular-nums;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #73757d;
  box-shadow: 0 0 0 0 rgba(130, 132, 142, 0);
  transition: background 300ms ease, box-shadow 300ms ease;
}

.state-live .status-dot,
.state-ready .status-dot {
  background: #8a91ff;
  box-shadow: 0 0 0 5px rgba(94, 106, 210, 0.13);
}

.shot-wrap {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9.25;
  container-type: inline-size;
  background: #111216;
}

.product-shot {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 1;
  filter: none;
  transform: scale(var(--shot-scale, 1.008));
  transform-origin: center center;
  transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
}

.state-labels .product-shot,
.state-live .product-shot,
.state-ready .product-shot {
  transform: scale(var(--shot-scale, 1));
}

.pdf-sheet {
  position: absolute;
  top: 14%;
  left: 20%;
  width: 60%;
  height: 70%;
  padding: 8% 7%;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 4px;
  background: #f3f3f0;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.28);
  color: #26272b;
  transform: rotate(-1.2deg) scale(1);
  transition: opacity 600ms ease, transform 750ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pdf-sheet strong {
  display: block;
  margin-top: 5%;
  font-size: clamp(12px, 2vw, 22px);
  letter-spacing: -0.04em;
}

.pdf-tag {
  display: inline-flex;
  padding: 3px 5px;
  border: 1px solid #c8c8c8;
  border-radius: 4px;
  color: #777;
  font-size: 7px;
  font-weight: 700;
}

.pdf-lines {
  width: 55%;
  height: 14%;
  margin-top: 7%;
  background: repeating-linear-gradient(to bottom, #bbb 0 1px, transparent 1px 6px);
  opacity: 0.7;
}

.pdf-mini-plan {
  position: absolute;
  right: 8%;
  bottom: 10%;
  left: 8%;
  height: 42%;
  border: 1px solid #9c9c9c;
  background:
    linear-gradient(90deg, transparent 32%, #aaa 32% 32.4%, transparent 32.4% 69%, #aaa 69% 69.4%, transparent 69.4%),
    linear-gradient(0deg, transparent 47%, #aaa 47% 47.5%, transparent 47.5%);
}

.state-crop .pdf-sheet {
  opacity: 0.2;
  transform: rotate(0deg) scale(1.08);
}

.state-labels .pdf-sheet,
.state-live .pdf-sheet,
.state-ready .pdf-sheet {
  opacity: 0;
  transform: scale(1.14);
  pointer-events: none;
}

.crop-frame {
  position: absolute;
  inset: 13% 18% 12% 19%;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 10px;
  opacity: 0;
  box-shadow: 0 0 0 100vmax rgba(5, 6, 8, 0.28);
  transform: scale(0.9);
  transition: opacity 450ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.crop-frame span {
  position: absolute;
  top: -27px;
  left: 0;
  color: rgba(255, 255, 255, 0.75);
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.state-crop .crop-frame {
  opacity: 1;
  transform: scale(1);
}

.scan-line {
  position: absolute;
  top: 13%;
  bottom: 12%;
  left: 20%;
  width: 1px;
  background: linear-gradient(transparent, rgba(255, 255, 255, 0.95), transparent);
  opacity: 0;
}

.state-crop .scan-line {
  opacity: 0.85;
  animation: scan 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}

.label-chip {
  position: absolute;
  padding: 5px 7px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  background: rgba(16, 17, 21, 0.86);
  color: rgba(255, 255, 255, 0.88);
  font-size: clamp(7px, 0.8vw, 10px);
  opacity: 0;
  transform: translateY(7px) scale(0.96);
  transition: opacity 400ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
}

.label-a { top: 35%; left: 32%; }
.label-b { top: 53%; left: 47%; }
.label-c { top: 28%; left: 59%; }

.state-labels .label-chip,
.state-live .label-chip,
.state-ready .label-chip {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.state-labels .label-b { transition-delay: 90ms; }
.state-labels .label-c { transition-delay: 170ms; }

.live-ring {
  position: absolute;
  top: 53%;
  left: 47%;
  width: 13%;
  aspect-ratio: 1;
  border: 1px solid rgba(141, 151, 255, 0.86);
  border-radius: 50%;
  opacity: 0;
  transform: translate(-42%, -38%) scale(0.6);
  transition: opacity 400ms ease, transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
}

.live-ring span {
  position: absolute;
  inset: 34%;
  border-radius: 50%;
  background: #8d97ff;
  box-shadow: 0 0 28px rgba(94, 106, 210, 0.85);
}

.state-live .live-ring,
.state-ready .live-ring {
  opacity: 1;
  transform: translate(-42%, -38%) scale(1);
}

.state-live .live-ring {
  animation: breathe 2.2s ease-in-out infinite;
}

.ready-card {
  position: absolute;
  right: 4%;
  bottom: 5%;
  display: grid;
  min-width: 130px;
  padding: 12px 13px;
  grid-template-columns: 1fr auto;
  gap: 2px 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 11px;
  background: rgba(12, 13, 16, 0.88);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
  color: #fff;
  opacity: 0;
  transform: translateY(12px) scale(0.98);
  backdrop-filter: blur(14px);
  transition: opacity 450ms ease, transform 550ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ready-card span {
  grid-column: 1 / -1;
  color: #85878f;
  font-size: 8px;
  text-transform: uppercase;
}

.ready-card strong {
  font-size: 12px;
  font-weight: 620;
}

.ready-card em {
  color: #aab0ff;
  font-size: 9px;
  font-style: normal;
}

.state-ready .ready-card {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.stage-progress {
  display: grid;
  height: 4px;
  grid-template-columns: repeat(5, 1fr);
  gap: 2px;
  background: #15161a;
}

.stage-progress span {
  background: #27282e;
  transition: background 350ms ease;
}

.stage-progress span.done {
  background: #d9d9df;
}

.stage-sequence {
  display: grid;
  padding: 11px 14px 12px;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.045);
  background: #101115;
}

.stage-sequence span {
  color: #55575f;
  font-size: 8px;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-align: center;
  text-transform: uppercase;
  transition: color 300ms ease;
}

.stage-sequence span::before {
  display: inline-block;
  width: 4px;
  height: 4px;
  margin: 0 5px 1px 0;
  border-radius: 50%;
  background: #363840;
  content: "";
  transition: background 300ms ease, box-shadow 300ms ease;
}

.stage-sequence span.done {
  color: #80828a;
}

.stage-sequence span.done::before {
  background: #8e9098;
}

.stage-sequence span.active {
  color: #e4e5e9;
}

.stage-sequence span.active::before {
  background: #9da5ff;
  box-shadow: 0 0 0 4px rgba(94, 106, 210, 0.12);
}

.demo-beats {
  list-style: none;
  margin: 0;
  padding: 0;
}

.mobile-beat {
  display: none;
}

.demo-beat {
  display: flex;
  min-height: 72vh;
  align-items: center;
  opacity: 0.34;
  transition: opacity 400ms ease;
}

.demo-beat.active {
  opacity: 1;
}

.beat-copy {
  max-width: 400px;
  padding: 46px 0;
}

.beat-copy > p {
  margin: 0 0 15px;
  color: var(--quiet);
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.beat-copy h3 {
  margin: 0;
  font-size: clamp(30px, 3vw, 44px);
  font-weight: 600;
  letter-spacing: -0.055em;
  line-height: 1.02;
}

.beat-copy span {
  display: block;
  margin-top: 18px;
  color: var(--muted);
  font-size: 16px;
  line-height: 1.55;
}

.story {
  max-width: 1380px;
  margin: 0 auto;
  padding: 170px 30px;
}

.story-heading {
  max-width: 870px;
}

.story-heading > p:not(.eyebrow),
.teams-copy > p:not(.eyebrow),
.final-copy > p:not(.eyebrow) {
  max-width: 700px;
  margin: 28px 0 0;
  color: var(--muted);
  font-size: clamp(18px, 2vw, 24px);
  letter-spacing: -0.025em;
  line-height: 1.42;
}

.story-heading .quiet {
  font-size: 14px !important;
  color: var(--quiet) !important;
}

.story-full .story-heading {
  margin-bottom: 68px;
}

.wide-product {
  display: flex;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid var(--hairline);
  border-radius: 28px;
  background: #0e0f12;
  box-shadow: 0 42px 100px rgba(27, 27, 31, 0.13);
}

.wide-shot {
  position: relative;
  z-index: 0;
  overflow: hidden;
  flex: 0 0 auto;
  aspect-ratio: 16 / 9;
  container-type: inline-size;
  background: #f3f6f8;
}

.wide-shot > :deep(.mock) {
  width: 100%;
}

.wide-caption {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 19px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  background: #0e0f12;
  color: #8d8e95;
  font-size: 11px;
}

.wide-caption span:first-child {
  color: #e5e5e8;
  font-weight: 550;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(420px, 1.15fr);
  gap: clamp(60px, 8vw, 130px);
  align-items: center;
}

.split.reverse .story-heading {
  order: 2;
}

.split.reverse > :last-child {
  order: 1;
}

.signal-line {
  margin-top: 34px;
  flex-wrap: wrap;
  gap: 9px;
  color: var(--quiet);
  font-size: 12px;
}

.signal-line span,
.signal-line strong {
  padding: 7px 9px;
  border: 1px solid var(--hairline);
  border-radius: 7px;
  background: #fafafa;
}

.signal-line strong {
  color: var(--ink);
  font-weight: 620;
}

.signal-line i {
  color: #b0b0b4;
  font-style: normal;
}

.teams {
  padding: 170px max(30px, calc((100vw - 1380px) / 2));
  background: #f5f5f7;
}

.teams-copy {
  max-width: 920px;
  margin-bottom: 78px;
}

.role-rail {
  border-top: 1px solid var(--hairline);
}

.role-rail > div {
  display: grid;
  min-height: 126px;
  padding: 28px 0;
  grid-template-columns: 70px minmax(220px, 0.7fr) 1fr;
  gap: 30px;
  align-items: baseline;
  border-bottom: 1px solid var(--hairline);
}

.role-rail span {
  color: #aaaab0;
  font-size: 11px;
}

.role-rail strong {
  font-size: clamp(22px, 2.4vw, 34px);
  font-weight: 570;
  letter-spacing: -0.045em;
}

.role-rail p {
  max-width: 520px;
  margin: 0;
  color: var(--muted);
  line-height: 1.55;
}

.final-cta {
  position: relative;
  display: grid;
  min-height: 90vh;
  place-items: center;
  overflow: hidden;
  padding: 130px 30px;
  background: #0d0e11;
  color: #fff;
  text-align: center;
}

.final-cta::after {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 45%, rgba(116, 121, 185, 0.12), transparent 42%);
  content: "";
  pointer-events: none;
}

.orbital-plan {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(70vw, 940px);
  transform: translate(-50%, -50%) scale(1.08);
  opacity: 0.12;
  filter: blur(0.2px);
}

.orbital-plan :deep(.fig) {
  box-shadow: none;
}

.final-copy {
  position: relative;
  z-index: 2;
  display: flex;
  max-width: 900px;
  flex-direction: column;
  align-items: center;
}

.final-copy .eyebrow {
  color: #92939a;
}

.final-copy > p:not(.eyebrow) {
  color: #9d9ea5;
}

.final-copy .solid {
  margin-top: 34px;
  background: #fff;
  color: #111216;
}

.final-copy .solid:hover {
  background: #ededf0;
}

.sheet {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(12, 13, 16, 0.45);
  backdrop-filter: blur(18px);
}

.card {
  position: relative;
  width: min(520px, 100%);
  padding: 38px;
  border: 1px solid rgba(20, 20, 24, 0.08);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 34px 100px rgba(0, 0, 0, 0.2);
}

.card .eyebrow {
  margin-bottom: 13px;
}

.card h2 {
  margin: 0;
  padding-right: 34px;
  font-size: clamp(36px, 6vw, 54px);
  font-weight: 620;
  letter-spacing: -0.06em;
  line-height: 0.98;
}

.card > p:not(.eyebrow) {
  margin: 20px 0 28px;
  color: var(--muted);
  line-height: 1.55;
}

.close {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f0f0f2;
  color: #686970;
  font-size: 22px;
  line-height: 1;
}

form {
  display: grid;
  gap: 14px;
}

label {
  display: grid;
  gap: 7px;
  color: #6f7076;
  font-size: 11px;
  font-weight: 600;
}

input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid #d8d8dc;
  border-radius: 12px;
  background: #fafafa;
  color: #111216;
  font: inherit;
  font-size: 14px;
}

form .solid {
  margin-top: 6px;
}

.success {
  display: flex;
  margin-top: 28px;
  padding: 17px;
  gap: 12px;
  align-items: center;
  border-radius: 14px;
  background: #f2f2f4;
}

.success > span {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: #17181c;
  color: #fff;
}

.success p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.success strong {
  color: var(--ink);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes scan {
  0%, 10% { transform: translateX(0); opacity: 0; }
  20% { opacity: 0.8; }
  70% { opacity: 0.8; }
  90%, 100% { transform: translateX(47vw); opacity: 0; }
}

@keyframes breathe {
  0%, 100% { box-shadow: 0 0 0 0 rgba(94, 106, 210, 0.05); }
  50% { box-shadow: 0 0 0 13px rgba(94, 106, 210, 0.12); }
}

@media (max-width: 980px) {
  .theater-grid,
  .split {
    grid-template-columns: 1fr;
  }

  .theater-hint.desktop-hint {
    display: none;
  }

  .theater-hint.mobile-hint {
    display: block;
  }

  .theater-pin {
    height: 430vh;
  }

  .theater-grid {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    min-height: 100svh;
    flex-direction: column;
    gap: 16px;
    overflow: hidden;
    background: #f5f5f7;
  }

  .theater-grid::before,
  .theater-grid::after {
    content: "";
    pointer-events: none;
  }

  .theater-grid::before {
    flex: 1 1 0;
    order: 0;
  }

  .theater-grid::after {
    flex: 1 1 0;
    order: 3;
  }

  .stage-column {
    z-index: 2;
    order: 1;
    flex: 0 0 auto;
  }

  .sticky-stage {
    top: 0;
  }

  .shot-wrap {
    --shot-native: 880px;
  }

  .product-shot,
  .state-labels .product-shot,
  .state-live .product-shot,
  .state-ready .product-shot {
    position: absolute;
    top: 0;
    left: 0;
    width: var(--shot-native);
    height: calc(var(--shot-native) * 9.25 / 16);
    transform: scale(calc(100cqi / var(--shot-native)));
    transform-origin: top left;
  }

  .wide-shot {
    position: relative;
    --shot-native: 1120px;
  }

  .wide-shot > :deep(.mock) {
    position: absolute;
    top: 0;
    left: 0;
    width: var(--shot-native);
    height: calc(var(--shot-native) * 9 / 16);
    transform: scale(calc(100cqi / var(--shot-native)));
    transform-origin: top left;
  }

  .demo-beats-viewport {
    position: relative;
    order: 2;
    flex: 0 0 auto;
    overflow: hidden;
    min-height: 11.5rem;
  }

  .demo-beats {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  .mobile-beat {
    display: block;
  }

  .mobile-beat .beat-copy {
    max-width: none;
    margin: 0;
    padding: 0;
    text-align: left;
  }

  .dial-fwd-enter-active,
  .dial-fwd-leave-active,
  .dial-back-enter-active,
  .dial-back-leave-active {
    transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .dial-fwd-enter-from {
    opacity: 0;
    transform: translateY(18px);
  }

  .dial-fwd-leave-to {
    opacity: 0;
    transform: translateY(-18px);
  }

  .dial-back-enter-from {
    opacity: 0;
    transform: translateY(-18px);
  }

  .dial-back-leave-to {
    opacity: 0;
    transform: translateY(18px);
  }

  .split.reverse .story-heading,
  .split.reverse > :last-child {
    order: initial;
  }

  .role-rail > div {
    grid-template-columns: 46px 1fr;
  }

  .role-rail p {
    grid-column: 2;
  }
}

@media (max-width: 680px) {
  .bar {
    padding: 18px 18px;
  }

  .bar .nav-link {
    display: none;
  }

  .source-card,
  .twin-card {
    min-width: 0;
    padding: 8px 9px;
  }

  .source-card {
    top: 5%;
    left: 3%;
  }

  .twin-card {
    right: 3%;
    bottom: 5%;
  }

  .theater {
    padding: 168px 18px 80px;
  }

  .stage-sequence {
    padding-inline: 8px;
  }

  .stage-sequence span {
    font-size: 7px;
  }

  .stage-sequence span::before {
    display: none;
  }

  .theater-intro {
    margin-bottom: 42px;
  }

  .theater-grid {
    top: 0;
    gap: 10px;
  }

  .sticky-stage {
    top: 0;
  }

  .product-window {
    border-radius: 17px;
  }

  .window-bar {
    min-height: 39px;
  }

  .demo-status {
    max-width: 138px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .story,
  .teams {
    padding: 110px 20px;
  }

  .story-full .story-heading,
  .teams-copy {
    margin-bottom: 46px;
  }

  .wide-product {
    border-radius: 18px;
  }

  .wide-caption {
    gap: 4px;
    padding: 8px 12px;
    align-items: flex-start;
    flex-direction: column;
    font-size: 10px;
    line-height: 1.3;
  }

  .role-rail > div {
    min-height: auto;
    padding: 24px 0;
    grid-template-columns: 34px 1fr;
    gap: 16px;
  }

  .final-cta {
    min-height: 78vh;
    padding: 100px 20px;
  }

  .orbital-plan {
    width: 120vw;
  }

  .card {
    padding: 30px 22px 24px;
    border-radius: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .page *,
  .page *::before,
  .page *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }

  .sticky-stage,
  .theater-grid {
    position: relative;
    top: auto;
    min-height: 0;
    overflow: visible;
  }

  .theater-grid::before,
  .theater-grid::after {
    display: none;
  }

  .theater-pin {
    height: auto;
  }

  .demo-beats-viewport {
    overflow: visible;
    min-height: 0;
  }

  .demo-beats {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip: auto;
  }

  .mobile-beat {
    display: none;
  }

  .demo-beat {
    flex: none;
    min-height: auto;
    opacity: 1;
  }

  .product-shot {
    opacity: 1;
    filter: none;
  }

  .pdf-sheet,
  .crop-frame,
  .scan-line {
    display: none;
  }
}
</style>
