<script setup>
import { ref } from "vue";
import PlanFigure from "../components/PlanFigure.vue";

const accessOpen = ref(false);
const email = ref("");
const company = ref("");
const submitted = ref(false);

function onWhitelist(e) {
  e.preventDefault();
  if (!email.value.includes("@")) return;
  submitted.value = true;
}
</script>

<template>
  <div class="page">
    <nav class="bar">
      <a class="brand" href="#top">Space Twin</a>
      <button class="solid" type="button" @click="accessOpen = true">Request access</button>
    </nav>

    <header id="top" class="hero">
      <h1>A PDF in. A twin out.</h1>
      <p>AI labels the floorplan. Operations gets the building.</p>
      <div class="hero-actions">
        <button class="solid" type="button" @click="accessOpen = true">Request access</button>
        <a class="text-link" href="#problem">Read the floor</a>
      </div>
    </header>

    <div class="hero-film">
      <img class="still" src="/hero-twin.jpg" alt="Space Twin occupancy twin" />
      <button class="hit hit-list" type="button" aria-label="Open Fashion Co. in whitelist" @click="accessOpen = true" />
      <button class="hit hit-map" type="button" aria-label="Open labeled twin" @click="accessOpen = true" />
      <button class="hit hit-detail" type="button" aria-label="View details — whitelist" @click="accessOpen = true" />
    </div>

    <section class="scene" id="problem">
      <div class="copy">
        <h2>The floor is still a PDF.</h2>
        <p>
          Most properties still run on drawings made for a plotter. The useful map is buried inside a sheet: title block,
          revision cloud, fire legend, a north arrow the size of a room. Ops prints it, pins it, photographs it, then
          tracks occupancy somewhere else.
        </p>
        <p>
          Names live in a legend. Status lives in a ticket tool. The walk of the building happens in a third place.
          When two people argue about a bay, they are not looking at the same object — they are looking at two exports
          of a document that was never meant to operate.
        </p>
        <p>
          Space Twin treats the floor as the issue tracker. Labels land on the rooms. Occupancy sits on those rooms.
          The canvas is the product, not a second UI beside the drawing.
        </p>
      </div>
      <PlanFigure tone="pdf" caption="Floorplan PDF · margins still on the sheet" />
    </section>

    <section class="scene flip" id="how">
      <div class="copy">
        <h2>How a twin is made</h2>
        <p>
          A waitlisted operator sends the plan they already have. The pipeline converts the PDF to a working image,
          finds the content box, and throws away the chrome that is not the floor.
        </p>
        <p>
          Rooms are named and bounded on that crop. Coordinates move with the crop so a hover on Sephora is Sephora,
          not a legend box from the original sheet. Non-room area recedes. Functional space stays readable.
        </p>
        <p>
          Live status rides a socket onto those same polygons. Busy, available, vacant — the twin updates without a
          refresh. Export is for operators who already have a seat. This site is the film; the engine stays off it.
        </p>
        <ol class="beats">
          <li><strong>PDF</strong> Crop to the floor.</li>
          <li><strong>Labels</strong> Names on edges.</li>
          <li><strong>Live</strong> Status on rooms.</li>
          <li><strong>Export</strong> Twin to the operator.</li>
        </ol>
      </div>
      <PlanFigure tone="labels" caption="AI labeling spaces · names on the crop" />
    </section>

    <section class="scene" id="live">
      <div class="copy">
        <h2>Selected space stays bright.</h2>
        <p>
          Once labels exist, the twin is a reading, not a gallery. Pick a unit and it holds full opacity. The rest of
          the plate drops to about a third. Hall, core, vacant bay — they remain as structure, not as competing UI.
        </p>
        <p>
          Occupancy is map ink, not brand color. High-traffic fill is indigo on the plan only. Marketing chrome stays
          white on void. That split is how ops can scan a mall plate in one glance without a rainbow of product accents.
        </p>
        <p>
          The live beat is a pulse on the selected stroke, not a dashboard of charts. If the number matters, it sits
          next to the name of the room, in tabular figures, on the same film.
        </p>
      </div>
      <PlanFigure tone="live" caption="Twin live · Sephora selected, floor recedes" />
    </section>

    <section class="scene flip" id="who">
      <div class="copy">
        <h2>Built for people who run the floor</h2>
        <p>
          Retail ops need named units and vacant bays on the mall plate — not a spreadsheet of store codes that has to
          be reconciled to a PDF after every lease change.
        </p>
        <p>
          Facilities walks the same drawing the crew already knows. Status should move on that drawing. A refresh to
          see “busy” is a failure of the twin.
        </p>
        <p>
          Proptech already has the document. The twin is structured geometry from that document, ready for the rest of
          the stack — not a new drawing to commission.
        </p>
        <p>
          Secondary readers can watch. The primary job is the operator who has to answer “what is this space” while
          standing in it.
        </p>
      </div>
      <PlanFigure tone="vacant" caption="Vacant bay on the plate · dashed, not deleted" />
    </section>

    <section class="scene" id="gate">
      <div class="copy">
        <h2>Invite only</h2>
        <p>
          This page is the film of a twin. Conversion — PDF in, labeled crop, live rooms — runs for waitlisted
          operators. Request a seat with a work email and the property you run.
        </p>
        <p>
          No customer logos. No invented occupancy percentages as social proof. The preview is enclosed retail because
          that is the scene on the film, not a claim about a named mall.
        </p>
        <button class="solid" type="button" @click="accessOpen = true">Join the whitelist</button>
      </div>
      <PlanFigure tone="pdf" caption="Engine off this site · screenshot is the demo" />
    </section>

    <section class="proof">
      <blockquote>
        The canvas is the product. Labels live on the floor, not in a second UI.
      </blockquote>
      <ul>
        <li><time>Aug 19</time> Twin preview for enclosed retail</li>
        <li><time>Soon</time> PDF inference for waitlisted operators</li>
      </ul>
    </section>

    <footer class="foot">
      <span>Space Twin</span>
      <button class="text" type="button" @click="accessOpen = true">Request access</button>
    </footer>

    <aside v-if="accessOpen" class="sheet" @click.self="accessOpen = false">
      <div class="card">
        <h2>Invite only</h2>
        <p>This screenshot is the demo. The engine is not on this site.</p>
        <form v-if="!submitted" @submit="onWhitelist">
          <input v-model="email" type="email" required placeholder="Work email" />
          <input v-model="company" type="text" placeholder="Property" />
          <button class="solid" type="submit">Join the whitelist</button>
        </form>
        <p v-else class="ok">Listed — {{ email }}</p>
        <button class="text" type="button" @click="accessOpen = false">Close</button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  background: #08090a;
  color: #ececee;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}

.page :deep(*)::selection {
  background: #ececee;
  color: #0b0c0d;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1280px;
  margin: 0 auto;
  padding: 16px 24px 0;
}

.brand {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: inherit;
  text-decoration: none;
}

.hero {
  max-width: 720px;
  margin: 0 auto;
  padding: 36px 24px 16px;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: clamp(40px, 6vw, 64px);
  letter-spacing: -0.07em;
  line-height: 0.96;
  font-weight: 500;
}

.hero p {
  margin: 12px 0 20px;
  color: #8b9098;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: center;
}

.solid {
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-radius: 8px;
  background: #fff;
  color: #0b0c0d;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.solid:focus-visible,
.text:focus-visible,
.text-link:focus-visible,
.brand:focus-visible,
input:focus-visible {
  outline: 2px solid #ececee;
  outline-offset: 3px;
}

.text-link {
  color: #8b9098;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.text-link:hover {
  color: #ececee;
}

.hero-film {
  position: relative;
  max-width: 1280px;
  margin: 0 auto 10px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  background: #0c0d0f;
  box-shadow: 0 40px 80px rgba(0, 0, 0, 0.45);
}

.still {
  display: block;
  width: 100%;
  height: auto;
  vertical-align: top;
}

.hit {
  position: absolute;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.hit-list {
  top: 18%;
  left: 1.2%;
  width: 17%;
  height: 28%;
}

.hit-map {
  top: 16%;
  left: 20%;
  width: 56%;
  height: 78%;
}

.hit-detail {
  top: 18%;
  right: 1.2%;
  width: 21%;
  height: 78%;
}

.scene {
  display: grid;
  grid-template-columns: minmax(280px, 1fr) minmax(280px, 1.1fr);
  gap: 48px 56px;
  align-items: center;
  max-width: 1280px;
  margin: 0 auto;
  padding: 96px 24px 0;
}

.scene.flip {
  grid-template-columns: minmax(280px, 1.1fr) minmax(280px, 1fr);
}

.scene.flip .copy {
  order: 2;
}

.scene.flip > :last-child {
  order: 1;
}

.copy h2 {
  margin: 0 0 20px;
  font-size: clamp(26px, 3.4vw, 36px);
  letter-spacing: -0.05em;
  font-weight: 500;
  line-height: 1.15;
}

.copy p {
  margin: 0 0 16px;
  max-width: 65ch;
  color: #8b9098;
  font-size: 16px;
  line-height: 1.55;
}

.beats {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.beats li {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #c5c7cc;
  font-size: 14px;
}

.beats strong {
  color: #6e737a;
  font-weight: 600;
}

.proof {
  max-width: 720px;
  margin: 0 auto;
  padding: 96px 24px 48px;
}

.proof blockquote {
  margin: 0 0 28px;
  font-size: 22px;
  letter-spacing: -0.04em;
  font-weight: 500;
  line-height: 1.25;
}

.proof ul {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.proof li {
  display: flex;
  gap: 20px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #c5c7cc;
  font-size: 14px;
}

.proof time {
  color: #6e737a;
  width: 64px;
}

.foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 24px 48px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: #6e737a;
  font-size: 13px;
}

.sheet {
  position: fixed;
  inset: 0;
  z-index: 8;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.55);
}

.card {
  width: min(400px, calc(100vw - 32px));
  padding: 24px;
  border-radius: 12px;
  background: #111214;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card h2 {
  margin: 0;
  font-size: 26px;
  letter-spacing: -0.05em;
  font-weight: 500;
}

.card p {
  color: #8a8f98;
}

form {
  display: grid;
  gap: 8px;
}

input {
  height: 40px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0c0d0e;
  color: inherit;
  padding: 0 12px;
  font: inherit;
}

.text {
  margin-top: 10px;
  border: 0;
  background: none;
  color: #8a8f98;
  cursor: pointer;
  font: inherit;
}

.foot .text {
  margin: 0;
}

.ok {
  color: #ececee !important;
}

@media (max-width: 900px) {
  .hero,
  .bar {
    text-align: left;
  }

  .hero-actions {
    justify-content: flex-start;
  }

  .scene,
  .scene.flip {
    grid-template-columns: 1fr;
    padding-top: 64px;
    gap: 24px;
  }

  .scene.flip .copy,
  .scene.flip > :last-child {
    order: unset;
  }
}
</style>
