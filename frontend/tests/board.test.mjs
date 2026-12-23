import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COLUMNS, buildCards, fold, layOut, pinsFor } from '../src/demo/board.js';
import { readSpaces } from '../src/demo/plan.js';

const load = (id) => JSON.parse(readFileSync(new URL(`../src/demo/samples/${id}.json`, import.meta.url)));
const kanda = load('kanda-riverside');
const cards = buildCards(kanda);
const codes = (type) => cards.filter((c) => c.type === type).map((c) => c.code);
const at = (board, id) => COLUMNS.find((c) => board[c.id].some((card) => card.id === id))?.id;
const ids = (list) => list.map((c) => c.id);

test('the board holds the five findings, the leases ending soon and the empty shops', () => {
  assert.equal(codes('billing')[0], 'G-03');
  assert.deepEqual(codes('billing').sort(), ['G-03', 'G-04', 'G-09', 'G-12', 'K-02']);
  assert.deepEqual(codes('renew').sort(), ['G-02', 'G-04', 'G-08', 'G-10', 'K-01']);
  assert.deepEqual(cards.filter((c) => c.type === 'renew').map((c) => c.due), ['31 Jan 2027', '31 Jan 2027', '28 Feb 2027', '31 Mar 2027', '31 May 2027']);
  assert.deepEqual(codes('fill').sort(), ['G-05', 'G-14']);
});

test('money on a card is worked out from the sample and never stated as certain', () => {
  const g03 = cards.find((c) => c.code === 'G-03');
  assert.equal(g03.value, '฿15,255');
  assert.match(g03.note, /possibly/);
  const { area } = readSpaces(kanda).find((s) => s.label === 'G-05');
  assert.equal(cards.find((c) => c.id === 'fill:G-05').value, `฿${Math.round(area * 1300).toLocaleString('en-US')}`);
});

test('findings wait to be checked, and one settled in Review does not come back', () => {
  const start = layOut(cards);
  for (const card of cards.filter((c) => c.type === 'billing')) assert.equal(at(start, card.id), 'check');
  const decided = layOut(buildCards(kanda, { decisions: { 'area:G-03': 'raise', 'merged:G-12': 'keep' } }));
  assert.equal(at(decided, 'area:G-03'), 'doing');
  assert.equal(at(decided, 'merged:G-12'), 'done');
});

test('a lease ending soon keeps its card and shop when its label is left unlinked', () => {
  const label = cards.find((c) => c.type === 'billing' && c.code === 'G-04');
  const after = buildCards(kanda, { decisions: { [label.id]: 'skip' } });
  assert.equal(after.find((c) => c.id === 'renew:G-04').shop, label.shop);
});

test('a move changes the column and the pin, and undo puts both back', () => {
  const move = { id: 'area:G-03', to: 'waiting' };
  const pin = (board) => pinsFor(board).find((p) => p.id === move.id).status;
  const before = layOut(cards);
  const after = layOut(cards, [move]);
  assert.deepEqual([pin(before), pin(after)], ['check', 'waiting']);
  assert.equal(after.waiting[0].id, move.id);
  assert.equal(Object.values(after).flat().length, cards.length);
  assert.deepEqual(layOut(cards, []), before);
});

test('a card can be dropped before another card, at the end, or lower in its own column', () => {
  const { check } = layOut(cards);
  const [first, second, third] = ids(check);
  assert.deepEqual(ids(layOut(cards, [{ id: third, to: 'check', before: first }]).check).slice(0, 3), [third, first, second]);
  assert.equal(ids(layOut(cards, [{ id: first, to: 'check', before: null }]).check).at(-1), first);
  assert.deepEqual(ids(layOut(cards, [{ id: first, to: 'check', before: third }]).check).slice(0, 3), [second, first, third]);
});

test('a shop with two jobs has two pins', () => {
  const pins = pinsFor(layOut(cards));
  const { shop } = cards.find((c) => c.id === 'renew:G-04');
  assert.equal(pins.filter((p) => p.shop === shop).length, 2);
  assert.equal(pins.length, cards.length);
});

test('every sample builds a board with unique cards on real shops, even at a wrong scale', () => {
  for (const id of ['kanda-riverside', 'orchid-link', 'mango-yard']) {
    const sample = load(id);
    const spaces = new Set(readSpaces(sample).map((s) => s.id));
    for (const metres of [undefined, sample.dimension.metres / 2]) {
      const list = buildCards(sample, { metres });
      assert.equal(new Set(ids(list)).size, list.length);
      for (const card of list) {
        assert.ok(card.shop === null || spaces.has(card.shop), card.id);
        assert.ok(card.title && card.next && card.value && COLUMNS.some((c) => c.id === card.start), card.id);
        assert.doesNotMatch(JSON.stringify(card), /undefined|NaN/);
      }
    }
  }
});

test('picking a shop keeps all of its work on show and folds the rest', () => {
  const board = layOut(cards);
  const shop = cards.find((c) => c.code === 'G-04').shop;
  const { shown, rest } = fold(board.check, { shop, card: 'renew:G-04' });
  assert.deepEqual(shown.map((c) => c.code), ['G-04', 'G-04']);
  assert.equal(shown.length + rest.length, board.check.length);
  assert.equal(fold(board.doing, { shop, card: 'renew:G-04' }).rest.length, board.doing.length);
  assert.equal(fold(board.check, { shop, card: 'renew:G-04' }, true).rest.length, 0);
});

test('with nothing picked a long column shows its first three cards and a short one shows all', () => {
  const { shown, rest } = fold(cards);
  assert.deepEqual(ids(shown), ids(cards.slice(0, 3)));
  assert.equal(rest.length, cards.length - 3);
  assert.equal(fold(cards.slice(0, 4)).rest.length, 0);
});

test('work without a space on the plan does not pull in other work that has none', () => {
  const list = [{ id: 'a', shop: null }, { id: 'b', shop: null }];
  assert.deepEqual(ids(fold(list, { shop: null, card: 'a' }).shown), ['a']);
});

test('every card belongs to exactly one team on the landing page', () => {
  const source = readFileSync(new URL('../src/components/TeamView.vue', import.meta.url), 'utf8');
  const work = [...source.matchAll(/work: \[([^\]]+)\]/g)].flatMap((m) => m[1].match(/\w+/g));
  assert.equal(new Set(work).size, work.length);
  for (const card of buildCards(load('kanda-riverside'))) assert.ok(work.includes(card.id.split(':')[0]), card.id);
});
