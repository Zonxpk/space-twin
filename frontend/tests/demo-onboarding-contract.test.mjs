import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

const [router, landing, onboarding, canvas] = await Promise.all([
  read("src/router/index.js"),
  read("src/views/Landing.vue"),
  read("src/views/DemoOnboarding.vue"),
  read("src/components/SpartialCanvas.vue"),
]);

test("router wires a named frontend demo route before the catch-all", () => {
  assert.match(router, /import DemoOnboarding from ["']\.\.\/views\/DemoOnboarding\.vue["']/);
  assert.match(router, /path:\s*["']\/demo["']/);
  assert.match(router, /name:\s*["']demo["']/);
  assert.match(router, /component:\s*DemoOnboarding/);
  assert.ok(router.indexOf('path: "/demo"') < router.indexOf("path: \"/:pathMatch(.*)*\""));
});

test("onboarding declares the approved five-step sequence and local initial state", () => {
  const declaration = onboarding.match(/const\s+steps\s*=\s*(\[[\s\S]*?\n\];)/);
  assert.ok(declaration, "the actual steps array is declared");
  const steps = Function(`"use strict"; return (${declaration[1].slice(0, -1)});`)();
  assert.deepEqual(steps.map(({ id }) => id), ["pdf", "crop", "labels", "live", "ready"]);
  assert.equal(new Set(steps.map(({ id }) => id)).size, 5, "step IDs are unique");
  assert.match(onboarding, /const\s+activeIndex\s*=\s*ref\(0\)/);
  assert.match(onboarding, /:mode=["']activeStep\.id["']/);
  assert.match(onboarding, /import SpartialCanvas from ["']\.\.\/components\/SpartialCanvas\.vue["']/);
});

test("onboarding exposes controls and visible progress", () => {
  assert.match(onboarding, />Back<|aria-label=["']Back/i);
  assert.match(onboarding, />Next<|aria-label=["']Next/i);
  assert.match(onboarding, />Skip<|aria-label=["']Skip/i);
  assert.match(onboarding, /aria-label=["']Demo progress["']/i);
  assert.match(onboarding, /aria-current=["']step["']/);
  assert.match(onboarding, /of 5|5 steps|stepCount/);
  assert.match(onboarding, /:disabled=["']activeIndex\s*===\s*0["']/);
  assert.match(onboarding, /function\s+goBack\(\)\s*\{\s*activeIndex\.value\s*=\s*Math\.max\(activeIndex\.value\s*-\s*1,\s*0\)/);
  assert.match(onboarding, /function\s+goNext\(\)\s*\{\s*activeIndex\.value\s*=\s*Math\.min\(activeIndex\.value\s*\+\s*1,\s*steps\.length\s*-\s*1\)/);
  assert.match(onboarding, /function\s+skipToReady\(\)\s*\{\s*activeIndex\.value\s*=\s*steps\.length\s*-\s*1/);
});

test("onboarding uses router links for every return-home action", () => {
  assert.match(onboarding, /<RouterLink\s+class=["']demo-brand["']\s+to=["']\/["']/);
  assert.match(onboarding, /<RouterLink\s+class=["']back-link["']\s+to=["']\/["']/);
  assert.match(onboarding, /<RouterLink\s+v-else\s+class=["']control primary["']\s+to=["']\/["']/);
  assert.doesNotMatch(onboarding, /<(?:a|RouterLink)\b[^>]+href=["']\/["']/);
});

test("onboarding implements focus and reduced-motion accessibility contracts", () => {
  assert.match(onboarding, /prefers-reduced-motion/);
  assert.match(onboarding, /nextTick/);
  assert.match(onboarding, /focus\(\)/);
  assert.match(onboarding, /aria-live=["']polite["']/);
  assert.match(onboarding, /tabindex=["']-1["']/);
  assert.match(onboarding, /aria-labelledby/);
  assert.match(onboarding, /:focus-visible|focus-visible/);
  assert.match(onboarding, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(onboarding, /disabled|:disabled/);
});

test("ready state provides accessible sample-space selection and reflects it on the canvas", () => {
  for (const room of ["Project room", "Ops room", "Workshop"]) assert.match(onboarding, new RegExp(room));
  assert.match(onboarding, /const\s+selectedSpace\s*=\s*ref\(/);
  assert.match(onboarding, /@click=["']selectSpace\(space\)["']/);
  assert.match(onboarding, /:aria-pressed=["']space\.id\s*===\s*selectedSpace\.id["']/);
  assert.match(onboarding, /:aria-current=["']space\.id\s*===\s*selectedSpace\.id\s*\?\s*['"]true['"]/);
  assert.match(onboarding, /role=["']status["'][^>]*aria-live=["']polite["']/);
  assert.match(onboarding, /:selected-space=["']selectedSpace\.id["']/);
  assert.match(canvas, /selectedSpace/);
  assert.match(canvas, /interactive/);
});

test("onboarding stays frontend-only and reuses the standalone canvas", () => {
  assert.doesNotMatch(onboarding, /fetch\s*\(|XMLHttpRequest|WebSocket|src\/client|services\/websocket|Upload\.vue/);
  assert.match(onboarding, /<SpartialCanvas/);
  assert.match(canvas, /role=["']img["']/);
  assert.match(canvas, /modeLabel/);
});

test("Watch the demo opens the working theater on the landing page", () => {
  assert.match(landing, /@click="watchDemo"/);
  assert.match(landing, /<HotelDemo embedded/);
  assert.doesNotMatch(landing, /Open guided demo/);
  assert.match(landing, /Scripted product demo/i);
  assert.match(landing, /Request access/);
});

test("Watch the demo has an opaque, high-contrast focus indicator", () => {
  assert.match(landing, /\.watch:focus-visible[^}]*outline:\s*3px\s+solid\s+#3f4fa3/i);
});

test("onboarding stacks before the narrow layout can overflow", () => {
  assert.match(onboarding, /@media\s*\(max-width:\s*860px\)/);
});

test("onboarding docs use the frontend test directory command", async () => {
  const docs = await Promise.all([
    read("../docs/superpowers/plans/2026-08-29-demo-onboarding.md"),
    read("../docs/superpowers/specs/2026-08-29-demo-onboarding-design.md"),
  ]);
  for (const doc of docs) {
    assert.match(doc, /bun test tests\//);
    assert.doesNotMatch(doc, /bun test (?:frontend\/)?tests\/\*\.test\.mjs/);
    assert.match(doc, /npm run build/);
  }
});
