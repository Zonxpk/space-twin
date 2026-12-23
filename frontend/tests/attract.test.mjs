import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { LENGTH, attract } from '../src/demo/attract.js';
import { buildHunt, tryWall } from '../src/demo/hunt.js';

const sample = JSON.parse(readFileSync(new URL('../src/demo/samples/kanda-riverside.json', import.meta.url)));
const { shops, hunt } = buildHunt(sample);
const [g03] = hunt;
const frames = Array.from({ length: Math.ceil(LENGTH / 16) }, (_, i) => attract(i * 16, g03));

test('the edit starts at the billed size and ends on the traced wall, with the same figures as the card', () => {
  const pulled = frames.filter((f) => f.phase === 'ready').map((f) => tryWall(g03, f.share));
  assert.equal(pulled[0].area, g03.edit.billed);
  assert.equal(pulled[0].card.value, '฿0');
  assert.deepEqual(pulled.at(-1), { area: g03.area, card: g03.card });
});

test('the cursor never jumps, also when the edit repeats', () => {
  frames.slice(1).forEach((f, i) => {
    const step = Math.hypot(f.cursor[0] - frames[i].cursor[0], f.cursor[1] - frames[i].cursor[1]);
    assert.ok(step < 40, `frame ${i}: ${step}`);
  });
});

test('the edit plays twice and then stops', () => {
  const sends = frames.filter((f, i) => i && f.carded && !frames[i - 1].carded).length;
  assert.equal(sends, 2);
  assert.ok(LENGTH < 20_000);
});

test('a trial wall is worth its share of the measured area', () => {
  const { area, card } = tryWall(g03, 0.8);
  assert.equal(area, 73.5);
  assert.equal(card.value, `฿${Math.round((80.6 - 73.5) * 1350).toLocaleString('en-US')}`);
  assert.match(card.note, /possibly overbilled/);
});

test('only plain rectangles with one lease can be pulled', () => {
  const pullable = shops.filter((s) => s.edit).map((s) => s.code);
  assert.ok(pullable.includes('G-03'));
  for (const code of ['G-01', 'G-05', 'G-12', 'K-02']) assert.ok(!pullable.includes(code), code);
});
