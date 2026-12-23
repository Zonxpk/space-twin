import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const landing = await readFile(new URL('../src/views/Landing.vue', import.meta.url), 'utf8');
const floorplanMock = await readFile(new URL('../src/components/DetailedFloorplanMock.vue', import.meta.url), 'utf8');
const design = await readFile(new URL('../DESIGN.md', import.meta.url), 'utf8');

test('landing presents a five-step scripted product theater', () => {
  for (const step of ['pdf', 'crop', 'labels', 'live', 'ready']) {
    assert.match(landing, new RegExp(`id:\\s*["']${step}["']`), `missing scripted demo step: ${step}`);
  }
  assert.match(landing, /Scripted product demo/i);
  assert.doesNotMatch(landing, /placeholder=["'][^"']*(ask|prompt|ai)/i);
});

test('demo supports reduced motion and does not expose a chat input', () => {
  assert.match(landing, /prefers-reduced-motion/i);
  assert.match(landing, /aria-label=["']Scripted product demo/i);
  assert.doesNotMatch(landing, /contenteditable/i);
  assert.doesNotMatch(landing, /<textarea/i);
});

test('landing product visuals are code-rendered rather than raster screenshots', () => {
  assert.match(landing, /DetailedFloorplanMock/);
  assert.doesNotMatch(landing, /<img\b/i);
  assert.doesNotMatch(landing, /hero-twin\.jpg|space-twin-screenshot\.png/i);
});

test('hero opens the demo and takes its figures from the sample, not typed in', async () => {
  const [hero, plan] = await Promise.all(
    ['Hero', 'PlanHunt'].map((name) => readFile(new URL(`../src/components/${name}.vue`, import.meta.url), 'utf8')),
  );
  assert.match(landing, /<Hero\b/);
  assert.match(hero, /<PlanHunt\b/);
  assert.match(hero, /to=["']\/demo["']/);
  assert.match(hero, /tenants are invented/);
  assert.match(plan, /prefers-reduced-motion/);
  assert.doesNotMatch(hero + plan, /15,255|91\.9|80\.6|฿\d/);
});

test('hero floorplan presentation removes app chrome and preserves demo and full variants', () => {
  assert.match(floorplanMock, /presentation:\s*\{\s*type:\s*String,\s*default:\s*["']full["']/);
  assert.match(floorplanMock, /hero:\s*presentation === 'hero'/);
  assert.match(floorplanMock, /v-if=["']!hero && presentation !== 'demo'["'] class=["']sidebar["']/);
  assert.match(floorplanMock, /v-if=["']!hero && presentation !== 'demo'["'] class=["']topbar["']/);
  assert.match(floorplanMock, /v-if=["']presentation === 'demo'["'] class=["']demo-toolbar["']/);
  assert.doesNotMatch(floorplanMock, /hero-toolbar/);
  assert.match(floorplanMock, /grid-template-rows:minmax\(0,1fr\)/);
  assert.match(floorplanMock, /\.mock\.hero \.content,.mock\.hero\.compact \.content\{padding:0;gap:0\}/);
});

test('scripted demo uses isolated product chrome while One workspace keeps the full app presentation', () => {
  assert.match(
    landing,
    /<DetailedFloorplanMock\s+class=["']product-shot["'][^>]*:mode=["']activeDemo["'][^>]*presentation=["']demo["'][^>]*\/>/,
  );
  assert.match(landing, /<section class=["']story story-full["'] id=["']workspace["'][\s\S]*?<DetailedFloorplanMock mode=["']ready["']\s*\/>/);
  assert.match(floorplanMock, /presentation:\s*\{\s*type:\s*String,\s*default:\s*["']full["']/);
  assert.match(floorplanMock, /v-if=["']!hero && presentation !== 'demo'["'] class=["']sidebar["']/);
  assert.match(floorplanMock, /v-if=["']!hero && presentation !== 'demo'["'] class=["']topbar["']/);
  assert.match(floorplanMock, /v-if=["']presentation === 'demo'["'] class=["']demo-toolbar["']/);
  assert.match(floorplanMock, /class=["']demo-location["'][^>]*>[\s\S]*?Riverside Workspace[\s\S]*?Level 03/);
});

test('detailed floorplan mock is native Space Twin rather than a copied retail-mall demo', () => {
  assert.match(floorplanMock, /Space Twin/i);
  for (const copiedIdentity of [
    'BR-0412',
    'sales/sqm',
    'leasable units',
    'Gourmet market',
    'Kamu tea',
    'Nara coffee',
    'Mister Donut',
  ]) {
    assert.doesNotMatch(floorplanMock, new RegExp(copiedIdentity, 'i'));
  }
  assert.match(floorplanMock, /Connected signals/i);
  assert.match(floorplanMock, /Selected space/i);
});

test('story is editorial rather than a generic feature-card grid', () => {
  for (const phrase of [
    'One floor. One operational twin.',
    'Built for operators. Ready for teams.',
    'Make the floor operational.',
  ]) {
    assert.match(landing, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.doesNotMatch(landing, /class=["'][^"']*feature-grid/i);
});

test('design documentation locks the cinematic light direction', () => {
  assert.match(design, /Cinematic Product Theater/i);
  assert.match(design, /scripted/i);
  assert.match(design, /reduced motion/i);
  assert.match(design, /white/i);
});
