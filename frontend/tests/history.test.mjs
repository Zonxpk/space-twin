import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildCards } from '../src/demo/board.js';
import { ago, cardStory, currentAt, floorStory } from '../src/demo/history.js';

const load = (id) => JSON.parse(readFileSync(new URL(`../src/demo/samples/${id}.json`, import.meta.url)));
const cards = buildCards(load('kanda-riverside'));
const card = (id) => cards.find((c) => c.id === id);
const moves = [
  { id: 'label:space-2', to: 'doing', at: 1 },
  { id: 'area:G-03', to: 'doing', at: 2 },
  { id: 'area:G-03', to: 'doing', before: null, at: 3 },
  { id: 'area:G-03', to: 'waiting', at: 4 },
];

test('a card tells how it was found, then each change of column, but not moves inside one', () => {
  const story = cardStory(card('area:G-03'), cards, moves);
  assert.deepEqual(story.map((e) => e.title), ['G-03 read', 'Measured 91.9 sqm', '11.3 sqm not billed', 'Started', 'Waiting on tenant']);
  assert.deepEqual(story.map((e) => e.step), [null, null, 0, 2, 4]);
});

test('looking back marks the newest event that had happened by then', () => {
  const story = cardStory(card('area:G-03'), cards, moves);
  assert.equal(currentAt(story, null), 4);
  assert.equal(currentAt(story, 3), 3);
  assert.equal(currentAt(story, 1), 2);
  assert.equal(currentAt(floorStory(cards, moves, 16), 1), 3);
});

test('undoing the last move takes its event away', () => {
  assert.equal(floorStory(cards, moves, 16).length - floorStory(cards, moves.slice(0, -1), 16).length, 1);
});

test('only Space Twin and the visitor act, and a made-up start says so', () => {
  for (const id of ['kanda-riverside', 'orchid-link', 'mango-yard']) {
    const all = buildCards(load(id));
    for (const c of all) {
      const story = cardStory(c, all, []);
      assert.ok(story.every((e) => ['Space Twin', 'You', 'Made up'].includes(e.by) && !e.when), c.id);
      assert.equal(story.filter((e) => e.step === 0).length, 1, c.id);
      assert.equal(story.at(-1).by === 'Made up', c.start !== 'check', c.id);
    }
  }
});

test('a finding accepted in Review starts its story with that', () => {
  const accepted = buildCards(load('kanda-riverside'), { decisions: { 'area:G-03': 'raise' } });
  const last = cardStory(accepted.find((c) => c.id === 'area:G-03'), accepted, []).at(-1);
  assert.deepEqual([last.title, last.by, last.kind], ['Accepted', 'You', 'doing']);
});

test('times read as a person would say them', () => {
  assert.deepEqual([0, 59_000, 60_000, 59 * 60_000, 3 * 3_600_000].map((ms) => ago(0, ms)), ['just now', 'just now', '1 min ago', '59 min ago', '3 h ago']);
});
