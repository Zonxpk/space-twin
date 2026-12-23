# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Inferred (interview interrupted):** Primary user is a property / operations person who has a static floorplan PDF and needs a shared, labeled building they can operate from — occupancy, unit identity, “what is this space.” Landing copy addresses ops after AI labeling; the demo scene is enclosed retail (named units, occupancy %).

Secondary audiences in repo copy (not confirmed as primary): proptech, AEC, facilities, smart-building. Treat as later expansion, not the default screen.

## Product Purpose

Space Twin turns a floorplan document into an interactive digital twin: AI labels spaces; operations reads the building.

**Today’s shipped frontend** is an invite-only marketing surface: film of PDF → labels → live twin → export, plus a whitelist (work email + property). Copy states the conversion engine is not on this site.

**The product capability** (spec + backend + README) is the pipeline: upload PDF, convert to image, detect content box and rooms, crop, show an interactive map, push live room status over WebSocket.

Success (spec, not independently measured here): interactive cropped map within 30s of a standard PDF upload; content-box crop on most engineering PDFs; hover aligns with rooms; status on client within 1s; non-room areas visually distinct.

## Positioning

Mechanism neighbors cannot copy without the same pipeline: 2D plan in → AI content-box + named rooms → cropped map with dimmed non-room areas → live status on the twin. Landing line: “A PDF in. A twin out.”

## Operating Context

- Vue 3 + Vite frontend (`frontend/`), Go API + AI pipeline + WebSocket (`backend/`).
- Local: backend `:8080`, frontend `:5173`. Env: `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`.
- Deployed marketing/demo: https://space-twin.vercel.app/
- Workflow in spec: drag-and-drop PDF → process → cropped map → hover rooms → live Busy/Available (and similar).
- Current UI workflow: Request access / whitelist; engine stays off the public site.

## Capabilities and Constraints

Confirmed in code/docs:

- Name **Space Twin**.
- PDF → image (pdfjs), Konva visualization, TanStack Query, generated OpenAPI client.
- Backend: `POST /api/v1/upload`, `process/edges`, `process/edges-json`, `process/crop`, `GET /ws`.
- Entities: Floorplan, Room (name, coords, status), ContentBox, Status.
- Current router: `/` landing, `/demo` sandbox demo, `/guides/*` and `/th/*` search pages. All are prerendered at build time.
- `/demo` uses saved results for invented malls. The live conversion engine stays off the public site.

**Decided:** the site is a portfolio demo, not a product for sale. Search pages exist to learn which problem people look for.

**Undecided:** which audience is legally/commercially primary; accessibility standard; waitlist backend (form is client-side only in the landing).

## Brand Commitments

- Product name: Space Twin.
- Binding claim from shipped landing: “A PDF in. A twin out.” / “AI labels the floorplan. Operations gets the building.”
- Invite-only / whitelist framing is current product voice, not a visual recipe.
- Do not invent customers, logos, metrics, or case studies.

## Evidence on Hand

- Live URL: https://space-twin.vercel.app/
- Screenshot: `frontend/public/space-twin-screenshot.png`
- Hero still: `frontend/public/hero-twin.jpg` (and related `public/` assets)
- Landing “proof” is editorial, not a named customer: “Twin preview for enclosed retail”; “PDF inference for waitlisted operators” (Soon)
- Spec: `specs/001-pdf-floorplan-conversion/`
- Absence: no real testimonials, press, or measured conversion data in-repo. Do not fabricate them.

## Product Principles

1. The floorplan is the source of truth; labels and status sit on the plan, not beside a spreadsheet.
2. Public site sells the twin; the conversion engine is gated until access is granted.
3. Non-room space recedes; labeled rooms are the operable objects.
4. Do not invent social proof; show the mechanism (PDF → labels → live twin) instead.
5. Real-time status is what makes the map a twin, not a static crop.
