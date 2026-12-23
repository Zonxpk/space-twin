import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { monthsUntil, polygonArea, readSpaces, reconcile, summarise, toCsv } from '../src/demo/plan.js';

const load = (id) => JSON.parse(readFileSync(new URL(`../src/demo/samples/${id}.json`, import.meta.url)));
const kanda = load('kanda-riverside');
const orchid = load('orchid-link');
const mango = load('mango-yard');
const ids = (sample, options) => reconcile(sample, options).issues.map((i) => i.id.replace(/space-\d+/, 'space'));
const accept = (sample) => {
  const decisions = {};
  for (const issue of reconcile(sample).issues) decisions[issue.id] = issue.options[0].id;
  return reconcile(sample, { decisions });
};

test('area handles concave shapes', () => {
  assert.equal(polygonArea([[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]]), 12);
});

test('traced areas agree with the areas printed on every sample', () => {
  for (const sample of [kanda, orchid, mango]) {
    for (const space of readSpaces(sample).filter((s) => s.printedArea)) {
      assert.ok(Math.abs(space.area / space.printedArea - 1) < 0.01, `${sample.id} ${space.label}: ${space.area} vs ${space.printedArea}`);
    }
  }
});

test('changing the known length rescales every area by its square', () => {
  const [before] = readSpaces(kanda, 60);
  const [after] = readSpaces(kanda, 30);
  assert.ok(Math.abs(before.area / after.area - 4) < 0.01);
});

test('each sample raises exactly the problems planted in it', () => {
  assert.deepEqual(ids(kanda).sort(), ['area:G-03', 'label:space', 'label:space', 'merged:G-12', 'norecord:space']);
  assert.deepEqual(ids(orchid).sort(), ['area:B1-05', 'area:B1-10', 'area:B1-19', 'label:space', 'label:space']);
  assert.deepEqual(ids(mango).sort(), ['area:F-07', 'label:space', 'label:space']);
});

test('unread labels are linked to the right row, and only once a person agrees', () => {
  const suggested = (sample) => reconcile(sample).issues.filter((i) => i.kind === 'label').map((i) => i.row.code).sort();
  assert.deepEqual(suggested(kanda), ['G-04', 'G-09']);
  assert.deepEqual(suggested(orchid), ['B1-07', 'B1-12']);
  assert.deepEqual(suggested(mango), ['F-11', 'F-16']);

  const misread = reconcile(orchid).issues.find((i) => i.row.code === 'B1-12');
  assert.equal(misread.unit.misread, '8112');

  const issue = reconcile(kanda).issues.find((i) => i.kind === 'label' && i.row.code === 'G-09');
  assert.equal(reconcile(kanda).units.some((u) => u.code === 'G-09'), false);
  assert.equal(reconcile(kanda, { decisions: { [issue.id]: 'link' } }).units.some((u) => u.code === 'G-09'), true);
});

test('combining a split lease bills both rows against one space', () => {
  const { units, issues } = reconcile(kanda, { decisions: { 'merged:G-12': 'combine' } });
  assert.deepEqual(units.find((u) => u.code === 'G-12').rows.map((r) => r.code), ['G-12', 'G-13']);
  assert.equal(issues.some((i) => i.kind === 'nospace'), false);
});

test('rent difference counts only what was raised, and keeps over-billing separate', () => {
  assert.equal(summarise(reconcile(orchid)).underBilled, 0);
  const total = summarise(accept(orchid));
  const manual = (67.3 - 61) * 2350 + (110.9 - 98) * 1100;
  assert.ok(Math.abs(total.underBilled - manual) < 1200, `${total.underBilled} vs ${manual}`);
  assert.ok(total.overBilled > 0);
  assert.equal(total.open, 0);
});

test('excluded space leaves the lettable total', () => {
  const issue = reconcile(kanda).issues.find((i) => i.kind === 'norecord');
  const included = summarise(reconcile(kanda, { decisions: { [issue.id]: 'include' } }));
  const excluded = summarise(reconcile(kanda, { decisions: { [issue.id]: 'exclude' } }));
  assert.ok(Math.abs(included.area - excluded.area - issue.unit.area) < 0.11);
  assert.ok(included.vacant.some((u) => u.code === 'K-02'));
  assert.equal(included.vacantRent, excluded.vacantRent);
});

test('a rent-roll row with nowhere on the plan is reported', () => {
  const extra = { ...kanda, rentRoll: [...kanda.rentRoll, { code: 'G-99', tenant: 'Nobody', category: 'x', billedArea: 500, rate: 1, expires: '2028-01-31' }] };
  assert.ok(ids(extra).includes('nospace:G-99'));
});

test('months are counted from the rent-roll date', () => {
  assert.equal(monthsUntil('2027-01-31'), 1);
  assert.equal(monthsUntil('2028-12-31'), 24);
});

test('export has one line per unit and quotes commas', () => {
  const sample = { ...kanda, rentRoll: kanda.rentRoll.map((r) => (r.code === 'G-01' ? { ...r, tenant: 'Basket, "Vine"' } : r)) };
  const lines = toCsv(reconcile(sample)).trim().split('\r\n');
  assert.equal(lines.length, 17);
  assert.match(lines.find((l) => l.startsWith('G-01')), /"Basket, ""Vine"""/);
});
