import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITE, headTags, missing, pages, robots, sitemap } from '../src/seo.js';

test('titles and descriptions are unique and fit in a search result', () => {
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length);
  assert.equal(new Set(pages.map((p) => p.description)).size, pages.length);
  for (const page of pages) {
    assert.ok(page.title.length <= 65, `${page.path} title: ${page.title.length}`);
    assert.ok(page.description.length <= 160, `${page.path} description: ${page.description.length}`);
  }
});

test('translated pages point at each other', () => {
  for (const page of pages.filter((p) => p.alternate)) {
    assert.equal(pages.find((p) => p.path === page.alternate)?.alternate, page.path);
    assert.equal(headTags(page).match(/hreflang=/g).length, 2);
  }
});

test('structured data parses and carries the canonical address', () => {
  for (const page of pages) {
    const head = headTags(page);
    const data = JSON.parse(head.match(/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(data.url, SITE + page.path);
    assert.ok(head.includes(`<link rel="canonical" href="${data.url}">`));
  }
});

test('the missing page is kept out of search', () => {
  assert.match(headTags(missing), /noindex/);
  assert.equal(sitemap().match(/<loc>/g).length, pages.length);
  assert.match(robots(), /Sitemap: https:\/\/space-twin\.vercel\.app\/sitemap\.xml/);
});

test('every page names an icon and a share picture that exist', () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url));
  const icons = [...read('index.html').toString().matchAll(/rel="(?:apple-touch-)?icon" href="\/([^"]+)"/g)].map((m) => m[1]);
  assert.equal(icons.length, 3);
  for (const icon of icons) assert.ok(read(`public/${icon}`).length);
  for (const page of pages) {
    const image = new URL(headTags(page).match(/og:image" content="([^"]+)"/)[1]);
    const png = read(`public${image.pathname}`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  }
});
