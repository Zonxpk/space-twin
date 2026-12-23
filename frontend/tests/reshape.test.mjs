import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildHunt } from '../src/demo/hunt.js';
import { describeMove, moveCorner, planOf, waysOf } from '../src/demo/reshape.js';

const sample = JSON.parse(await readFile(new URL('../src/demo/samples/kanda-riverside.json', import.meta.url)));
const { shops, halls } = buildHunt(sample);
const plan = planOf(shops, halls);
const shop = (p, code) => p.shops.find((s) => s.code === code);
const cornerAt = (s, x, y) => s.polygon.findIndex((p) => Math.abs(p[0] - x) < 3 && Math.abs(p[1] - y) < 3);
const drag = (from, code, [x, y], by) => {
  const s = shop(from, code);
  const i = cornerAt(s, x, y);
  assert.ok(i >= 0, `${code} has a corner there`);
  return moveCorner(plan, from, s.id, i, [s.polygon[i][0] + by[0], s.polygon[i][1] + by[1]]);
};

test('a shared wall moves whole, so the shops next door give up the strip', () => {
  const next = drag(plan, 'G-03', [642, 196], [-60, 0]);
  assert.ok(shop(next, 'G-03').area > shop(plan, 'G-03').area);
  for (const code of ['G-01', 'G-02']) {
    assert.ok(shop(next, code).area < shop(plan, code).area, code);
    assert.equal(Math.round(shop(next, 'G-03').bounds[0] - shop(next, code).bounds[2]), Math.round(shop(plan, 'G-03').bounds[0] - shop(plan, code).bounds[2]), code);
  }
  assert.equal(shop(next, 'G-04'), shop(plan, 'G-04'));
});

test('the outer walls of the building stay where they are', () => {
  const g01 = shop(plan, 'G-01');
  assert.equal(waysOf(plan, g01.id, cornerAt(g01, 100, 196)), null);
  assert.equal(waysOf(plan, g01.id, cornerAt(g01, 633, 196)), 'across');
  assert.equal(waysOf(plan, g01.id, cornerAt(g01, 100, 609)), 'depth');
  assert.equal(waysOf(plan, g01.id, cornerAt(g01, 453, 609)), 'both');
});

test('no corner can be dragged far enough to break a room', () => {
  for (const s of shops) for (const i of s.polygon.keys()) for (const by of [[-5000, -5000], [5000, 5000], [-5000, 5000], [5000, -5000]]) {
    const next = moveCorner(plan, plan, s.id, i, [s.polygon[i][0] + by[0], s.polygon[i][1] + by[1]]);
    const boxes = next.shops.flatMap((a, n) => next.shops.slice(n + 1).map((b) => [a, b]));
    for (const r of next.shops) assert.ok(r.area > 2 && r.bounds[2] - r.bounds[0] > 44.9 && r.bounds[3] - r.bounds[1] > 44.9, `${s.code} corner ${i} leaves ${r.code}`);
    for (const [a, b] of boxes) {
      if ([a, b].some((r) => r.code === 'G-01') && [a, b].some((r) => r.code === 'G-02')) continue;
      const apart = a.bounds[2] <= b.bounds[0] || b.bounds[2] <= a.bounds[0] || a.bounds[3] <= b.bounds[1] || b.bounds[3] <= a.bounds[1];
      assert.ok(apart, `${s.code} corner ${i}: ${a.code} runs into ${b.code}`);
    }
  }
});

test('the corridor follows a shop front that moves', () => {
  const next = drag(plan, 'G-03', [844, 609], [0, -80]);
  const front = shop(next, 'G-03').bounds[3];
  assert.ok(next.halls[plan.corridor].some(([, y]) => Math.abs(y - front - 8.5) < 0.01));
});

test('the rent change adds up every shop that changed, at its own rate', () => {
  const next = drag(plan, 'G-03', [642, 196], [-60, 0]);
  const sum = plan.shops.reduce((n, s, i) => n + (next.shops[i].area - s.area) * s.rate, 0);
  const { value, rows } = describeMove(plan, next, shop(plan, 'G-03').id);
  assert.equal(Number(value.replace('−', '-').replace(/[^\d-]/g, '')), Math.round(sum));
  assert.deepEqual(rows.map(([code]) => code), ['G-03', 'G-01', 'G-02']);
});

test('dragging a corner back gives the scanned sizes again', () => {
  const next = drag(plan, 'G-03', [642, 196], [-20, 0]);
  const back = drag(next, 'G-03', [622, 196], [20, 0]);
  assert.deepEqual(back.shops.map((s) => s.area), plan.shops.map((s) => s.area));
});

test('a front that already moved still stops at the same line in the corridor', () => {
  const once = drag(plan, 'G-03', [844, 609], [0, 5000]);
  const twice = moveCorner(plan, once, shop(plan, 'G-03').id, cornerAt(shop(once, 'G-03'), 844, shop(once, 'G-03').bounds[3]), [844, 9000]);
  assert.equal(shop(twice, 'G-03').bounds[3], shop(once, 'G-03').bounds[3]);
});
