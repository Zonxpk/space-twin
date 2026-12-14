# Demo Onboarding Design

**Date:** 2026-08-29  
**Status:** Approved

## Summary

Add a frontend-only guided onboarding at `/demo`. It is a short, linear walkthrough that makes the existing Space Twin visual story explicit: a floorplan PDF becomes an interactive sample twin. The route reuses the existing five visual states—`pdf`, `crop`, `labels`, `live`, and `ready`—and renders the existing standalone `SpartialCanvas` component in every state.

The onboarding is intentionally independent of the Go backend. It uses local component state and the already-rendered sample canvas; it does not upload files, call generated API clients, open a WebSocket, or require backend availability.

## Goals

- Give a first-time visitor a direct, guided `/demo` experience.
- Preserve the approved five-state sequence and existing Space Twin visual language.
- Finish on an interactive sample twin state, not a form, prompt, or backend workflow.
- Provide clear navigation: Back, Next, Skip, visible progress, and a predictable completion action.
- Make keyboard use, focus movement, screen-reader state, and reduced-motion behavior explicit.
- Add a discoverable landing-page link without disrupting the existing product theater or waitlist/request-access CTA.
- Avoid invented customer names, customer logos, performance claims, or numeric product metrics.

## Non-goals

- No changes to the Go backend, API contract, generated client, WebSocket service, or upload flow.
- No replacement or restructuring of the existing landing-page theater.
- No new dependency, analytics integration, persistence, authentication, or waitlist behavior.
- No real PDF processing or user-uploaded floorplan in this route.

## User flow

1. A visitor selects a new “Open guided demo” link from the landing page. The existing theater and request-access controls remain in place.
2. `/demo` opens at step 1, `pdf`, with progress shown as `1 of 5` and the first progress item current.
3. Next advances in this exact order: `pdf` → `crop` → `labels` → `live` → `ready`.
4. Back returns to the preceding state and is disabled at `pdf`.
5. Skip jumps directly to `ready`. Skip remains available before completion and does not submit or contact anything.
6. At `ready`, the page describes the sample twin and exposes the rendered `SpartialCanvas` as the interactive sample surface. Next is replaced by a completion action that returns to `/` or an equivalent clearly labeled “Back to Space Twin” link; it does not call the backend.

## Step definitions

| ID | Label | Purpose | Canvas mode |
| --- | --- | --- | --- |
| `pdf` | Floorplan | Establish the source document and show the recognizable plan before interpretation. | `pdf` |
| `crop` | Isolate | Explain that the usable floor area is isolated from the sheet. | `crop` |
| `labels` | Label | Explain that spaces become named and addressable on the floor. | `labels` |
| `live` | Connect | Explain that operational signals appear on the spatial object. | `live` |
| `ready` | Twin ready | Present the completed sample twin and invite exploration of the interactive canvas. | `ready` |

Each step has a stable ID, short eyebrow/step label, title, body copy, and status text. Copy should stay factual and product-oriented, using the existing sample vocabulary such as Space Twin, Riverside Workspace, and Level 03 from `SpartialCanvas.vue`; it must not introduce fabricated metrics or customers.

## Layout and visual direction

Use a focused page-level `DemoOnboarding.vue` view rather than adding more state or markup to the already-large `Landing.vue`.

- Keep the existing light editorial/cinematic language: white or soft neutral page background, restrained dark type, indigo signal color, thin borders, compact product chrome, and generous whitespace.
- Present a compact onboarding header with Space Twin identity, a clear “Guided demo” label, and a route-safe link back to the landing page.
- Pair a readable step panel with the standalone `SpartialCanvas`, using `:mode="activeStep.id"`. The canvas is the visual source of truth for each state.
- Place progress above or beside the step content. The current step must be visually distinct and programmatically marked.
- Keep controls in a stable location so the page does not jump between steps. Use ordinary buttons for Back, Next, and Skip.
- At narrow widths, stack the step panel and canvas without hiding controls or progress.
- Do not add product theater logic to this view; `/demo` is the guided route and `/` remains the existing theatrical landing experience.

## Interaction and accessibility

- Use one semantic main landmark and a heading hierarchy with one page `h1` and one current-step heading.
- Give the step region a labeled live/update target, for example `aria-live="polite"`, so changing step copy is announced without making the whole page disruptive.
- Mark progress as an ordered list or equivalent navigation with `aria-label="Demo progress"`; mark the current item with `aria-current="step"`.
- Give the canvas a meaningful accessible label through the existing `SpartialCanvas` `role="img"` and mode label. Surrounding copy must explain the state; do not rely on the SVG alone.
- Move focus to the current step heading after Back, Next, or Skip, using `nextTick` and a template ref. Do not steal focus on initial page load.
- Back is disabled at the first step. Next advances one step. Skip goes to `ready`. Controls must have visible focus styles and remain keyboard reachable.
- Support `Enter` and `Space` through native buttons. Do not add global keyboard shortcuts that conflict with browser or assistive-technology behavior.
- Support `Escape` as a safe return to the landing page only if the implementation presents the onboarding as a dismissible overlay; the preferred full-page route needs no Escape-only behavior.
- Respect `prefers-reduced-motion: reduce`: skip transitions and animated canvas effects controlled by the onboarding, use immediate state changes and non-smooth navigation, and retain all information and controls. The existing canvas CSS reduction must remain effective.
- Ensure sufficient contrast, a visible focus indicator, touch-sized controls, and no information conveyed by color alone.

## State and routing contract

`DemoOnboarding.vue` owns only local state:

- `steps`: the constant five-step definition in the approved order.
- `activeIndex`: a bounded integer from `0` through `4`.
- `activeStep`: the derived current step.
- `reducedMotion`: a media-query preference used to choose immediate transitions/navigation.

The router adds a named `/demo` route pointing to `DemoOnboarding.vue` before the catch-all redirect. Landing navigation should use a normal Vue Router link or `router.push({ name: "demo" })`; it must not replace or intercept the existing theater’s `watchDemo` behavior. The link should be additive and can live beside “Watch the demo” or in the hero actions, with request access remaining a separate CTA.

## Frontend-only boundary

The demo view must not import from `src/client`, `src/services/websocket.js`, `Upload.vue`, or any backend-facing utility. Contract tests should verify the view source contains no fetch/XHR/WebSocket/API-client dependency and that `SpartialCanvas.vue` is imported directly. The build must succeed without a running backend.

## Acceptance criteria

- `/demo` resolves to the new onboarding view.
- The initial state is `pdf`; all five IDs appear exactly in the approved order.
- Back, Next, and Skip produce the specified bounded transitions; the completion state is `ready` and shows the interactive sample canvas.
- Progress is visible and exposes the current step to assistive technology.
- Heading focus, native-button keyboard behavior, reduced-motion behavior, focus styling, and responsive control availability are covered by tests or explicit implementation assertions.
- The landing page gains a link/CTA to `/demo` while retaining the product-theater controls and request-access controls.
- No API, WebSocket, upload, persistence, or fabricated proof-point dependency is introduced.
- `bun test tests/` and `npm run build` from `frontend/` pass.
