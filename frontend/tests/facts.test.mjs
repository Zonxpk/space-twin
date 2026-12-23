import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildCards, fold, layOut } from '../src/demo/board.js';
import { buildFacts, floorFacts, leaseMonths, rentRange, tryRent } from '../src/demo/facts.js';

const load = (id) => JSON.parse(readFileSync(new URL(`../src/demo/samples/${id}.json`, import.meta.url)));
const kanda = load('kanda-riverside');
const facts = buildFacts(kanda);
const byCode = (code) => [...facts.values()].find((f) => f.code === code);

test('a let shop shows the rent the roll bills, and its own rate changes nothing', () => {
  const shop = byCode('G-03');
  assert.equal(shop.rent, 108810);
  assert.equal(shop.rate, 1350);
  assert.equal(shop.market, 1180);
  assert.equal(tryRent(shop, shop.rate).change, 0);
  assert.deepEqual(tryRent(shop, 1450), { rent: 116870, change: 8060, against: 23 });
});

test('an empty shop earns nothing now, so the whole rent is new', () => {
  const shop = byCode('G-14');
  assert.equal(shop.rent, 0);
  assert.deepEqual([tryRent(shop, 1200).rent, tryRent(shop, 1200).change], [93960, 93960]);
});

test('a kiosk is not compared with full shops, and a space with no record has no rate', () => {
  assert.equal(tryRent(byCode('K-01'), 3400).against, null);
  assert.equal(byCode('K-02').rate, null);
});

test('the slider holds the rent now and the middle rate in every sample', () => {
  for (const id of ['kanda-riverside', 'orchid-link', 'mango-yard']) {
    for (const shop of buildFacts(load(id)).values()) {
      if (!shop.rate) continue;
      const { min, max } = rentRange(shop);
      for (const rate of [shop.rate, shop.market ?? shop.rate]) assert.ok(min <= rate && rate <= max, `${id} ${shop.code}`);
    }
  }
});

test('finished work leaves the floor numbers', () => {
  const cards = buildCards(kanda);
  const billing = (moves) => floorFacts(facts, layOut(cards, moves)).kinds.find((k) => k.id === 'billing');
  assert.deepEqual([billing([]).count, billing([]).money], [5, 15255]);
  assert.deepEqual([billing([{ id: 'area:G-03', to: 'done' }]).count, billing([{ id: 'area:G-03', to: 'done' }]).money], [4, 0]);
});

test('one kind of work stays and the rest folds', () => {
  const { check } = layOut(buildCards(kanda));
  const { shown, rest } = fold(check, { type: 'renew' });
  assert.ok(shown.length && shown.every((c) => c.type === 'renew'));
  assert.equal(shown.length + rest.length, check.length);
});

test('each lease sits in the month it ends, or is counted as later', () => {
  const { months, later } = leaseMonths(facts);
  assert.deepEqual([months[0].name, months[0].year, months[1].name, months[1].year, months[2].year], ['Dec', 2026, 'Jan', 2027, null]);
  assert.ok(months[1].shops.some((s) => s.code === 'G-04' && s.ends === '31 Jan 2027'));
  assert.equal(months.flatMap((m) => m.shops).length + later, [...facts.values()].filter((f) => f.isLet).length);
});
