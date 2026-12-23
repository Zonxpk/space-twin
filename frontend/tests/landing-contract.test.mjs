import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const [landing, hero, hunt, story, plan, tools, teams, questions] = await Promise.all(
  ['views/Landing', 'components/Hero', 'components/PlanHunt', 'components/PlanStory', 'components/ShopPlan', 'components/ToolGrid', 'components/TeamView', 'components/Questions'].map((name) => source(`src/${name}.vue`)),
);
const page = [landing, hero, hunt, story, plan, tools, teams, questions].join('\n');

test('hero opens the demo and says the mall is invented', () => {
  assert.match(landing, /<Hero\b/);
  assert.match(hero, /<PlanHunt\b/);
  assert.match(hero, /to=["']\/demo["']/);
  assert.match(hero, /tenants are invented/);
});

test('figures on the page come from the sample, not typed in', () => {
  assert.doesNotMatch(page, /15,255|91\.9|80\.6|฿\d/);
});

test('the story below the hero has four steps on the same sample', () => {
  for (const step of ['scan', 'check', 'assign', 'settle']) assert.match(story, new RegExp(`id: "${step}"`), step);
  assert.match(landing, /<PlanStory :sample="sample"/);
  assert.match(landing, /to="\/demo#board"/);
});

test('the page names no real brand and makes no claim the demo cannot show', () => {
  assert.doesNotMatch(page, /Uniqlo|Zara|Sephora/i);
  assert.doesNotMatch(page, /live signal|connected signal|real[- ]time|sec ago|operational twin/i);
});

test('every moving part respects reduced motion', () => {
  for (const [name, text] of Object.entries({ hunt, story, plan, tools, teams, questions })) assert.match(text, /prefers-reduced-motion/, name);
});

test('there is no chat box or prompt on the public page', () => {
  assert.doesNotMatch(page, /<textarea|contenteditable|placeholder=["'][^"']*(ask|prompt|ai)/i);
});

test('the questions say the mall is invented, nothing is uploaded and it is not for sale', () => {
  for (const words of [/are invented/, /nothing is uploaded/, /Is it for sale\?", "No\./]) assert.match(questions, words);
});
