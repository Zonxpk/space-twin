# Demo Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a backend-independent `/demo` guided onboarding that walks through `pdf → crop → labels → live → ready` with accessible controls and ends on the interactive sample `SpartialCanvas`.

**Architecture:** Create a focused `frontend/src/views/DemoOnboarding.vue` that owns the five-step local state, controls, focus handling, progress semantics, and reduced-motion behavior. Add one named route in `frontend/src/router/index.js` and one additive landing link in `frontend/src/views/Landing.vue`; leave the existing theater and waitlist flow intact. Extend the repository’s filesystem-based `node:test` contract-test pattern with a focused onboarding contract test.

**Tech Stack:** Vue 3 `<script setup>`, Vue Router 4, Vite, existing `SpartialCanvas.vue`, Bun or Node’s built-in `node:test`, filesystem source contracts.

## Global Constraints

- The route is frontend-only and must not depend on the Go backend.
- Use the exact five states and order `pdf → crop → labels → live → ready`.
- Reuse the standalone `frontend/src/components/SpartialCanvas.vue`.
- Include Back, Next, Skip, visible progress, keyboard/focus/accessibility behavior, and reduced-motion support.
- Finish on an interactive sample twin state.
- Add a landing CTA/link without disrupting the existing product theater or waitlist CTA.
- Prefer a new focused `DemoOnboarding.vue` view with minimal router/Landing changes; `Landing.vue` is already large.
- Do not fabricate metrics or customers.
- Write tests first using the existing Bun/node:test contract-test style.
- Do not add dependencies, backend calls, API clients, WebSockets, uploads, persistence, commits, or pushes.

---

## File map

- Create: `frontend/tests/demo-onboarding-contract.test.mjs` — source-level contract tests for route wiring, view behavior, landing integration, canvas reuse, and backend independence.
- Create: `frontend/src/views/DemoOnboarding.vue` — the complete local guided onboarding UI and styling.
- Modify: `frontend/src/router/index.js` — import the view and register the named `/demo` route before the catch-all.
- Modify: `frontend/src/views/Landing.vue` — add one additive link/CTA to `/demo` while preserving current theater and request-access controls.

## Test command contract

Run from `D:\Projects\floorplan-whiteboard-demo-onboarding\frontend`:

```sh
bun test tests/
npm run build
```

The first command must execute both the existing `tests/landing-contract.test.mjs` and the new `tests/demo-onboarding-contract.test.mjs`. The second command must complete without a backend process.

### Task 1: Add failing onboarding contract tests

**Files:**
- Create: `frontend/tests/demo-onboarding-contract.test.mjs`
- Read: `frontend/src/router/index.js`
- Read: `frontend/src/views/Landing.vue`
- Read: `frontend/src/components/SpartialCanvas.vue`

**Interfaces:**
- Consumes: source text loaded with `readFile(new URL(..., import.meta.url), "utf8")`, matching `frontend/tests/landing-contract.test.mjs`.
- Produces: executable contracts for the route, view, landing link, five-step state machine, controls, accessibility, reduced motion, and no-backend boundary.

- [ ] **Step 1: Write the failing test file**

Use this complete test structure and assertions; keep assertions source-level because the repository has no component-test runner configured:

```js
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
  for (const step of ["pdf", "crop", "labels", "live", "ready"]) {
    assert.match(onboarding, new RegExp(`id:\\s*["']${step}["']`));
  }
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
  assert.match(onboarding, /activeIndex\s*===\s*0|activeIndex\s*<=\s*0/);
  assert.match(onboarding, /activeIndex\s*=\s*4|ready/);
});

test("onboarding implements focus and reduced-motion accessibility contracts", () => {
  assert.match(onboarding, /prefers-reduced-motion/);
  assert.match(onboarding, /nextTick/);
  assert.match(onboarding, /focus\(\)/);
  assert.match(onboarding, /aria-live=["']polite["']/);
  assert.match(onboarding, /aria-labelledby/);
  assert.match(onboarding, /:focus-visible|focus-visible/);
  assert.match(onboarding, /disabled|:disabled/);
});

test("onboarding stays frontend-only and reuses the standalone canvas", () => {
  assert.doesNotMatch(onboarding, /fetch\s*\(|XMLHttpRequest|WebSocket|src\/client|services\/websocket|Upload\.vue/);
  assert.match(onboarding, /<SpartialCanvas/);
  assert.match(canvas, /role=["']img["']/);
  assert.match(canvas, /modeLabel/);
});

test("landing adds demo navigation without removing existing theater or waitlist actions", () => {
  assert.match(landing, /href=["']\/demo["']|to=["']\/demo["']|name:\s*["']demo["']/);
  assert.match(landing, /Scripted product demo/i);
  assert.match(landing, /Request access/);
});
```

- [ ] **Step 2: Run the new contract test and verify it fails**

Run:

```sh
bun test tests/demo-onboarding-contract.test.mjs
```

Expected: FAIL because `src/views/DemoOnboarding.vue` does not yet exist and the router/landing contracts are not yet present.

### Task 2: Implement the focused onboarding view

**Files:**
- Create: `frontend/src/views/DemoOnboarding.vue`
- Test: `frontend/tests/demo-onboarding-contract.test.mjs`
- Reuse: `frontend/src/components/SpartialCanvas.vue`

**Interfaces:**
- Consumes: `SpartialCanvas` prop `mode: String`; the exact five IDs from the spec.
- Produces: a page view with `steps`, `activeIndex`, `activeStep`, `goNext()`, `goBack()`, `skipToReady()`, `syncMotionPreference()`, and heading focus after navigation.

- [ ] **Step 1: Add the five-step local model and navigation functions**

Define `steps` in the exact order with concrete copy for Floorplan, Isolate, Label, Connect, and Twin ready. Use `const activeIndex = ref(0)`, a computed `activeStep`, and bounded functions: `goNext()` uses `Math.min(activeIndex.value + 1, steps.length - 1)`, `goBack()` uses `Math.max(activeIndex.value - 1, 0)`, and `skipToReady()` assigns `steps.length - 1`. Call `focusStepHeading()` after each state change with `nextTick`.

- [ ] **Step 2: Add semantic template structure and controls**

Create a `main` landmark with a single `h1`, a polite live step region labeled by the current heading, an ordered progress list with visible `Step N of 5` text and `aria-current="step"`, and a canvas panel containing `<SpartialCanvas :mode="activeStep.id" />`. Use native buttons for Back, Next, and Skip; disable Back at index `0`; replace Next at `ready` with a route link/button labeled “Back to Space Twin” that navigates to `/`.

- [ ] **Step 3: Add focus, reduced-motion, and responsive styling**

Give the current heading `ref="stepHeading"` and `tabindex="-1"`; focus it only after navigation. Register `window.matchMedia("(prefers-reduced-motion: reduce)")` on mount and remove its listener on unmount. Use the preference to avoid smooth scrolling or onboarding transitions; include `@media (prefers-reduced-motion: reduce)` to disable view animations. Add visible `:focus-visible` styles and a narrow breakpoint that stacks content while preserving progress and controls.

- [ ] **Step 4: Run the view-only contract subset and verify it passes**

Run:

```sh
bun test tests/demo-onboarding-contract.test.mjs --test-name-pattern="onboarding"
```

Expected: PASS for the four tests whose names include “onboarding”; the route and landing integration tests are excluded until Task 3.

### Task 3: Wire the route and additive landing CTA

**Files:**
- Modify: `frontend/src/router/index.js`
- Modify: `frontend/src/views/Landing.vue`
- Test: `frontend/tests/demo-onboarding-contract.test.mjs`

**Interfaces:**
- Consumes: `DemoOnboarding.vue` default export and route name `demo`.
- Produces: direct `/demo` navigation and a landing-page link that coexists with `watchDemo()` and `openAccess()`.

- [ ] **Step 1: Add the named route**

Import `DemoOnboarding` from `../views/DemoOnboarding.vue` and add `{ path: "/demo", name: "demo", component: DemoOnboarding }` before the existing `/:pathMatch(.*)*` redirect. Do not alter the home route or catch-all behavior.

- [ ] **Step 2: Add one normal landing link**

Add an `<a href="/demo">Open guided demo</a>` or a Vue Router `<RouterLink to="/demo">Open guided demo</RouterLink>` beside the existing hero/demo action. Preserve `watchDemo`, `openAccess`, “Watch the demo”, and every “Request access” control. Keep the change small and do not move the theater markup.

- [ ] **Step 3: Run the full contract suite**

Run from `frontend`:

```sh
bun test tests/
```

Expected: PASS for the existing landing contracts and all new onboarding contracts.

### Task 4: Verify the production build and perform the plan self-review

**Files:**
- Read only: `docs/superpowers/specs/2026-08-29-demo-onboarding-design.md`
- Read only: `frontend/src/views/DemoOnboarding.vue`
- Read only: `frontend/src/router/index.js`
- Read only: `frontend/src/views/Landing.vue`

**Interfaces:**
- Consumes: the implemented route/view/landing changes and the approved design.
- Produces: verified documentation-to-implementation coverage with no out-of-scope changes.

- [ ] **Step 1: Run the required build**

Run from `frontend`:

```sh
npm run build
```

Expected: Vite exits successfully and produces the normal build output without requiring the Go backend.

- [ ] **Step 2: Run the complete test command again**

Run from `frontend`:

```sh
bun test tests/
```

Expected: all contract tests pass.

- [ ] **Step 3: Check the working tree scope**

Run from the repository root:

```sh
git status --short
```

Expected: only the four implementation files listed in this plan and the two requested documentation files are changed or newly created; do not alter or remove pre-existing user files, and do not commit or push.

- [ ] **Step 4: Review requirements against the spec**

Confirm the implementation visibly provides all five states, Back/Next/Skip, progress, heading focus, native keyboard controls, reduced-motion handling, a ready-state interactive `SpartialCanvas`, frontend-only source boundaries, and a non-disruptive landing link. Search the final view and landing copy for invented metrics or customer names and remove any if found.
