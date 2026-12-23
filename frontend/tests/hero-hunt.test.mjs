import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { LENSES, buildHunt, sharedStart } from '../src/demo/hunt.js';

const samples = await Promise.all(
  ['kanda-riverside', 'orchid-link', 'mango-yard'].map(async (id) =>
    JSON.parse(await readFile(new URL(`../src/demo/samples/${id}.json`, import.meta.url)))),
);
const { shops, hunt } = buildHunt(samples[0]);
const shop = (code) => shops.find((s) => s.code === code);

test('the hunt holds all five problems, the costly one first', () => {
  assert.deepEqual(hunt.map((s) => s.code).sort(), ['G-03', 'G-04', 'G-09', 'G-12', 'K-02']);
  assert.equal(hunt[0].card.value, '฿15,255');
  assert.deepEqual(hunt[0].card.rows, [['Billed', '80.6 sqm'], ['Measured', '91.9 sqm']]);
  assert.match(hunt[0].card.note, /possibly unbilled/);
});

test('unread labels are not given away before they are found', () => {
  assert.deepEqual(shops.filter((s) => !s.readable).map((s) => s.code).sort(), ['G-04', 'G-09']);
});

test('every colour on the plan is explained in its key', () => {
  for (const lens of LENSES) {
    const tones = new Set(lens.key.map((k) => k.tone));
    for (const s of shops) assert.ok(tones.has(s.tones[lens.id]), `${lens.id} ${s.code} ${s.tones[lens.id]}`);
  }
});

test('lease and rent colours follow the figures', () => {
  assert.equal(shop('G-02').tones.lease, 'soon');
  assert.equal(shop('G-01').tones.lease, 'late');
  assert.equal(shop('G-07').tones.rent, 'step3');
  assert.equal(shop('K-01').tones.rent, 'step1');
  assert.equal(shop('G-05').tones.rent, 'empty');
});

test('a small plan leaves out the letter most codes share, and only that one', () => {
  assert.equal(sharedStart(['G-01', 'G-02', 'K-01']), 'G-');
  assert.equal(sharedStart(['G-01', 'K-01']), '');
  assert.equal(sharedStart(['Unread label', 'G-01A', 'G-01B']), 'G-');
  assert.equal(sharedStart(['101', '102']), '');
});
