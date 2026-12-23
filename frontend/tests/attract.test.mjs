import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { LENGTH, attract, restWall } from '../src/demo/attract.js';
import { buildHunt } from '../src/demo/hunt.js';
import { splitShop } from '../src/demo/split.js';

const sample = JSON.parse(readFileSync(new URL('../src/demo/samples/kanda-riverside.json', import.meta.url)));
const { shops, hunt } = buildHunt(sample);
const room = shops.find((s) => s.code === 'G-01');
const frames = Array.from({ length: Math.ceil(LENGTH / 16) }, (_, i) => attract(i * 16, hunt[0], room));

test('the edit finds the unbilled shop, then cuts the big room and leaves the wall where the page rests', () => {
  const at = (test) => frames.findIndex(test);
  assert.ok(at((f) => f.found) < at((f) => f.room));
  assert.ok(at((f) => f.room) < at((f) => f.cut !== null));
  const last = frames.at(-1);
  assert.equal(last.cut, restWall(room));
  assert.deepEqual([last.drawn, last.apart], [1, 0]);
});

test('the cursor never jumps, also when the edit repeats', () => {
  frames.slice(1).forEach((f, i) => {
    const step = Math.hypot(f.cursor[0] - frames[i].cursor[0], f.cursor[1] - frames[i].cursor[1]);
    assert.ok(step < 60, `frame ${i}: ${step}`);
  });
});

test('the room is cut twice and then the edit stops', () => {
  const cuts = frames.filter((f, i) => i && f.drawn === 1 && frames[i - 1].drawn !== 1).length;
  assert.equal(cuts, 2);
  assert.ok(LENGTH < 20_000);
});

test('the wall stays where both halves keep a front on the corridor', () => {
  for (const { cut } of frames) if (cut !== null) assert.ok(cut >= room.split.low && cut <= room.split.high);
  const [, , , front] = room.bounds;
  for (const x of [room.split.low, room.split.high]) {
    for (const part of splitShop(room, x).parts) {
      const xs = part.polygon.filter(([, y]) => Math.abs(y - front) < 2).map((p) => p[0]);
      assert.ok(Math.max(...xs) - Math.min(...xs) > 50, `${part.code} at ${x}`);
    }
  }
});

test('the halves add up to the room, and the extra rent is worked out from the rent roll', () => {
  const { parts: [kept, freed], change, card } = splitShop(room, restWall(room));
  assert.equal(Math.round((kept.area + freed.area) * 10) / 10, room.area);
  assert.deepEqual([kept.code, freed.code, freed.tones.type], ['G-01A', 'G-01B', 'empty']);
  const rates = sample.rentRoll.filter((r) => r.tenant && r.rate < 3000).map((r) => r.rate);
  assert.ok(rates.includes(room.split.market));
  assert.equal(change, Math.round(freed.area * (room.split.market - 480)));
  assert.equal(card.value, `+฿${change.toLocaleString('en-US')}`);
  assert.match(card.note, /if G-01B lets/);
});

test('a problem, an empty shop, a kiosk or a narrow shop cannot be split', () => {
  const can = shops.filter((s) => s.split).map((s) => s.code);
  assert.ok(can.includes('G-06'));
  for (const code of ['G-02', 'G-03', 'G-05', 'G-12', 'G-14', 'K-01', 'K-02']) assert.ok(!can.includes(code), code);
});
