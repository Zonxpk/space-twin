---
name: Space Twin
description: Cinematic Product Theater — Apple-like white editorial surface with the real spatial product as the hero
colors:
  paper: "#ffffff"
  soft: "#f5f5f7"
  soft-2: "#ececf0"
  ink: "#0b0b0f"
  muted: "#6e6e73"
  quiet: "#8a8a91"
  hairline: "rgba(20, 20, 24, 0.10)"
  stage: "#0c0d10"
  signal: "#5e6ad2"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(68px, 10vw, 150px)"
    fontWeight: 650
    lineHeight: 0.83
    letterSpacing: "-0.075em"
  story:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(48px, 6.6vw, 96px)"
    fontWeight: 620
    lineHeight: 0.94
    letterSpacing: "-0.065em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(18px, 2vw, 24px)"
    lineHeight: 1.42
rounded:
  control: "999px"
  field: "12px"
  figure: "24px"
  stage: "26px"
---

# Design System: Space Twin

## Creative North Star — Cinematic Product Theater

Space Twin should feel like a premium product reveal, not a conventional SaaS landing page. Borrow Apple’s presentation logic — one idea at a time, huge type, exact whitespace, deliberate pacing, a single hero artifact — without copying Apple’s brand styling or using SF Pro.

The page is **white editorial space around a dark, real product stage**. The contrast makes the operational twin feel like an object being presented rather than another website screenshot. The product demonstration carries the persuasion; marketing chrome recedes.

The public demo is deliberately **scripted**. Visitors never type an AI prompt, never interact with a fake chat assistant, and never trigger a pretend conversion workflow. Scrolling reveals the truthful Space Twin sequence:

`PDF → isolate floor → label spaces → connect live status → operational twin`

## Principles

1. **The product is the hero.** Use the actual Space Twin screenshots and DOM/SVG floorplan graphics. Do not generate fake application UI.
2. **One idea per scene.** Prefer a large headline, one supporting paragraph, and one dominant visual over card grids.
3. **White is the marketing canvas.** Ink, soft gray, and hairlines define the page. Dark material is reserved for the product theater and final reveal.
4. **Map color is data, not brand.** Indigo is allowed for occupancy, selected geometry, and live signal only. It does not become a CTA color.
5. **No invented proof.** No fake customer logos, fabricated occupancy percentages, testimonials, or exposed engine capabilities.

## Opening

The opening is mostly empty space and typography:

- Eyebrow: `Spatial operations, from the plan you already have.`
- Display: `Your floorplan, awake.`
- Primary CTA: `Request access`
- Secondary CTA: `Watch the demo`
- Supporting note: invite-only preview; no new drawing required.

Target display size is `clamp(68px, 10vw, 150px)` with tight tracking and an 0.83 line-height. The second line may use a neutral black-to-silver text gradient; this is the only decorative gradient in marketing copy.

## Signature Product Theater

The demo section is a long scroll scene with a sticky product window on the left and five editorial beats on the right.

### States

1. **PDF** — show the recognizable source sheet over a muted product surface.
2. **Crop / understand** — source sheet recedes; crop frame and scan line reveal the usable floor.
3. **Labels** — real product screenshot gains structure; label chips appear.
4. **Live** — full product color returns; selected/live signal pulses on the spatial canvas.
5. **Ready** — full operational twin, status card, and completed progress rail.

The state is driven by `IntersectionObserver` over scroll beats. No animation library is required. Transitions use native CSS and `cubic-bezier(0.22, 1, 0.36, 1)` for a controlled, high-damping reveal.

### Accessibility

- The theater has an explicit `aria-label` identifying it as a **Scripted product demo**.
- A visually hidden figure caption summarizes the entire sequence so no repeated live-region announcements are needed.
- There is no `textarea`, `contenteditable`, or prompt input in the public demo.
- All actionable controls retain visible focus states.
- The access sheet uses dialog semantics and closes with Escape.

### Reduced motion

When `prefers-reduced-motion: reduce` is active, the theater resolves to the final `ready` state. Sticky scrolling, scan loops, pulses, smooth scrolling, and long transforms are disabled. Story copy remains fully readable in normal document flow.

## Hero

The words sit in the centre and the product sits below them. The plan stays flat and sharp, on a real sample scan. Controls float over it as glass.

- **Strong colour belongs to the shops.** It always means something: shop type, rent or lease left, with a key in the bar. Dashed white means no tenant. Codes and names stay readable without colour.
- **Blue means selected or next. Red-pink (`#ff3366`) means “look here”.** Use red-pink only for the Space Twin cursor and the unbilled gap.
- **The gradient is a glimpse.** Soft orange on the left runs to purple-blue on the right, with fine grain, behind the plan only. Keep it near 10 to 20% of the first screen.
- **Two pieces of glass at most:** the panel and the bar. Keep the tint solid enough for small text.
- **The hunt has an end.** One problem is already open, the rest wait under pins, and finding them all leads to `/demo`.
- **The intro lasts under five seconds:** scan, colours, cursor, first problem. Any click skips it. Reduced motion starts at the end.
- **Figures come from `src/demo/hunt.js`.** Never type them in. Say “possibly unbilled”, because only the lease can settle it. Label the cursor “Space Twin”, never an invented person.

## Story Rhythm

After the theater, use large editorial scenes rather than a feature-card grid:

### One floor. One operational twin.
Full-width real workspace image. Explain the single shared canvas: geometry, labels, occupancy, and selection remain attached to the floor.

### Intelligence that reads the drawing.
Use a light `PlanFigure` in labels state. Explain isolation of the useful floor and structured geometry without pretending the source document disappears.

### From static plan to live operations.
Use the live `PlanFigure`. Show the flow `Plan → Space → Status → Action` as a compact inline sequence, not four cards.

### Built for operators. Ready for teams.
Use a restrained ruled rail for retail operations, facilities, and property teams. No icons or colored cards are necessary.

### Make the floor operational.
Finish on a dark field with a ghosted spatial plan behind one strong CTA. This inversion should feel like a finale, not a second theme.

## Color

### Marketing neutrals
- `paper #ffffff` — primary page ground.
- `soft #f5f5f7` — theater and team-story bands.
- `soft-2 #ececf0` — secondary neutral surface.
- `ink #0b0b0f` — headlines and primary control.
- `muted #6e6e73` — body copy.
- `quiet #8a8a91` — captions and eyebrows.
- `hairline rgba(20,20,24,.10)` — rules, boundaries, figure chrome.

### Product material
- `stage #0c0d10` — product theater only.
- `signal #5e6ad2` — occupancy/live data only.

## Type

Keep one sans-serif stack: Inter first, then system fallbacks. Apple is a spacing and presentation reference, not a font dependency.

- Hero display: 650 weight, very tight tracking.
- Story headlines: 620 weight, large and editorial.
- Body: 18–24px where the page is making a major claim; 14–16px inside product or support UI.
- Eyebrows: 11–13px, uppercase, sparse letter spacing.

## Shape & Depth

The public surface is flat and bright; depth is concentrated in the product.

- Product stage: 26px continuous-style radius, 1px dark hairline, one large diffuse shadow.
- Story figure: 24px radius, very light shadow.
- CTA: neutral near-black pill on white; white pill on the dark finale.
- Fields: 12px radius, soft gray fill/hairline.
- Avoid stacks of elevated cards.

## Imagery Policy

Use existing `hero-twin.jpg` and `space-twin-screenshot.png` as the primary product imagery. The actual workspace is more credible than generated UI. Generated imagery is only justified later if a real physical-space or hardware/environment visual is needed and cannot be represented by existing product assets; it should never fabricate product behavior.

## Responsive Behavior

Desktop keeps a sticky product stage beside the five demo beats, which advance vertically. Below ~980px the product stage sits above the copy and both stay vertically balanced in the viewport. Vertical scroll still drives the sequence; each beat fades and dials up or down in place instead of sliding sideways. Editorial story sections become single-column below ~980px. Mobile hero alignment shifts left to preserve scale and avoid a generic centered SaaS look.

## Do / Don’t

### Do
- Let the real product fill the viewport.
- Use huge type and generous white space.
- Keep transitions slow enough to read but short enough to feel responsive.
- Keep claims tied to the current product workflow.
- Make the scripted nature of the public demo explicit.

### Don’t
- Add an “Ask AI” input or fake chatbot.
- Use a generic icon-card feature grid.
- Introduce rainbow gradients or futuristic neon chrome. The hero glow described above is the one decorative gradient behind content.
- Generate fake app screenshots.
- Turn occupancy indigo into general brand decoration.
- Invent pricing, customer proof, or unsupported integrations.
