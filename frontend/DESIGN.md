---
name: Space Twin
description: Dark floorplan film — Inter on near-black, white control, occupancy as map data
colors:
  void: "#08090a"
  film: "#0c0d0f"
  overlay: "rgba(16, 17, 19, 0.88)"
  sheet: "#111214"
  field: "#0c0d0e"
  ink: "#ececee"
  mute: "#8b9098"
  quiet: "#6e737a"
  hairline: "rgba(255, 255, 255, 0.08)"
  hairline-strong: "rgba(255, 255, 255, 0.1)"
  cta: "#ffffff"
  cta-ink: "#0b0c0d"
  row-active: "#1c1e22"
  dim: "rgba(0, 0, 0, 0.55)"
  occ-hi-fill: "#24305c"
  occ-hi-stroke: "#5e6ad2"
  occ-mid-fill: "#1d2233"
  occ-mid-stroke: "#3d4566"
  occ-lo-fill: "#191b1f"
  vacant-stroke: "#3a3d44"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(40px, 6vw, 64px)"
    fontWeight: 500
    lineHeight: 0.96
    letterSpacing: "-0.07em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.05em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  film: "14px"
  pill: "50%"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "14px"
  xl: "24px"
  2xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.cta-ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
    typography: "{typography.label}"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.mute}"
    padding: "0"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  card-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "24px"
    width: "min(400px, calc(100vw - 32px))"
  film-stage:
    backgroundColor: "{colors.film}"
    rounded: "{rounded.film}"
  overlay-panel:
    backgroundColor: "{colors.overlay}"
    rounded: "{rounded.lg}"
    padding: "10px"
    width: "200px"
  list-row-active:
    backgroundColor: "{colors.row-active}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px"
---

# Design System: Space Twin

## Overview

**Creative North Star: "The Floorplan Film"**

The public surface is a still that becomes a living twin: a near-black page, a windowed stage, overlays that read like glass, and a plan that wakes from grayscale PDF into labeled rooms. Personality is quiet and dense. One typeface (Inter). The only loud control is a white filled button. Apple is the material reference — hairlines, blur, continuous corners — not San Francisco, not system blue as brand.

This is not colorful SaaS, not a fake 3D building, not a stock office hero. Occupancy indigo lives on the map as data ink. Brand ink is white on void.

**Key Characteristics:**
- Near-black void; the film is the product shot
- Inter 400/500/600 only
- White solid control; mute tertiary text
- Hairline light borders and 10px overlay blur
- Room color encodes occupancy, not brand

## Colors

A charcoal volume with one white control and map chroma reserved for occupancy.

### Primary
- **White control** (`cta`): the Request access / Export / Join actions. Rarity is the point.
- **CTA ink** (`cta-ink`): text on that control.

### Secondary
Omit as brand. **Signal indigo** (`occ-hi-fill` / `occ-hi-stroke`) is occupancy on the plan only.

### Neutral
- **Void** (`void`): page ground.
- **Film** (`film`): stage interior.
- **Sheet** (`sheet`): invite card.
- **Field** (`field`): inputs.
- **Ink** (`ink`): primary text.
- **Mute** / **Quiet**: captions, chrome, tertiary.
- **Hairline** / **Hairline strong**: Apple-like 1px light edges.

**The Map-Is-Not-Brand Rule.** Indigo, mid-navy, vacant dash — those are floor states. Do not use them on buttons, logos, or marketing chrome.

**The One White Rule.** Filled controls are white. Do not introduce a second filled accent on marketing chrome.

## Typography

**Display Font:** Inter (ui-sans-serif, system-ui)
**Body Font:** Inter (same stack)
**Label/Mono Font:** Inter; occupancy % uses tabular nums

**Character:** One voice, tight tracking on display, editorial density. Apple spacing discipline without SF.

### Hierarchy
- **Display** (500, clamp 40–64px, lh 0.96, tracking −0.07em): hero only.
- **Headline** (500, 26px, tracking −0.05em): sheet titles.
- **Title** (500, 20px, tracking −0.04em): selected unit name; proof quote at 22px / 1.25 is the same family, slightly larger.
- **Body** (400, 14px): proof list; 13px mute for detail copy.
- **Label** (400, 11–13px): brand mark 13px/600; chrome/caption 12px; eyebrows 11px.

**The Single-Cut Rule.** Do not add a second family. Do not switch to SF Pro.

## Layout

Hero copy stays a 720px centered column. The hero film and body scenes share a 1280px max width, 24px side padding. Body pages are **long scenes**: two columns (copy ~65ch + plan film), 96px top padding, 48–56px gutter; even scenes flip the illustration to the left. Below 900px the illustration stacks under the copy. Proof log stays 720px. Rhythm is 8px-based (6/8/10/12/14/24/36).

## Elevation & Depth

Apple-like materials over lift. Depth is blur, hairlines, and dimming. The only large shadow is the film stage (`0 40px 80px rgba(0, 0, 0, 0.45)`). Buttons do not lift. Overlay panels: `backdrop-filter: blur(10px)` on translucent charcoal. Invite uses a 55% black scrim, not a drop shadow on the card.

### Shadow Vocabulary
- **Film stage** (`box-shadow: 0 40px 80px rgba(0, 0, 0, 0.45)`): the windowed demo only.

**The Glass-Not-Lift Rule.** If it needs to feel above the plan, use blur + hairline, not a second shadow.

## Shapes

Continuous Apple-like corners, not pills except chrome dots (8px circles). Buttons and fields 8px; list rows 6px; overlay panels 10px; sheets 12px; film 14px. 1px light borders. Vacant rooms: no fill, 3 3 dash stroke. Plan units are axis-aligned rects over a sheet, not organic blobs.

## Components

### Buttons
- **Shape:** 8px corners, 36px tall, 14px horizontal padding, 600 weight.
- **Primary:** white fill, near-black label.
- **Hover / Focus:** no lift in the incumbent; keep fill. Focus should be visible in future work without a second accent color (hairline or ink ring).
- **Text:** mute, no border, used for Close.

### Cards / Containers
- **Film:** 14px, hairline-strong, film fill, deep shadow.
- **Overlay:** 10px, 88% charcoal, 8% hairline, blur 10px, 10px pad.
- **Sheet:** 12px, sheet fill, 8% hairline, 24px pad, max 400px.

### Inputs / Fields
- **Style:** 40px, 8px, field fill, 10% hairline, 12px pad.
- **Focus:** not specified in source; keep hairline language, no system-blue glow.

### Navigation
Sparse top bar in the 1280px column: 13px/600 wordmark left, white Request access right. No site-wide menu.

### Long scene (marketing body)
Copy column (h2 + 3–4 mute paragraphs, optional hairline beat list) beside a `PlanFigure` film. Illustration is always the occupancy plate in a window chrome — never stock offices or 3D towers. Tones: `pdf` (unlabeled gray rooms), `labels` (names on), `live` (one unit bright, rest 0.35), `vacant` (dashed bay held). Caption 12px mute under chrome.

### Film stage (signature)
Window chrome (three 8px dots, 12px title), caption centered, still image, 22% opacity SVG plan, unit list left, detail right. PDF beat: grayscale + contrast on the still. Live beat: labels on, selected pulse stroke to white, unselected rooms dim to 0.35.

### Occupancy map
- hi / mid / lo / vacant / pdf fills and strokes as tokens.
- Selected: full opacity; others dim after labels exist.

## Do's and Don'ts

### Do:
- **Do** keep the film as the first artifact; chrome recedes.
- **Do** illustrate body sections with the occupancy plate (`PlanFigure` tones), not photography of buildings.
- **Do** dim non-selected rooms (~0.35) after labels land.
- **Do** use white only for the primary filled control.
- **Do** borrow Apple hairlines, blur, and 8–14px radii; keep Inter.
- **Do** treat occupancy indigo as map data.

### Don't:
- **Don't** add SF Pro, New York, or a display serif.
- **Don't** paint marketing chrome with occupancy indigo.
- **Don't** invent customer logos, 3D towers, or stock offices.
- **Don't** lift buttons with shadows.
- **Don't** introduce a second filled brand color.
