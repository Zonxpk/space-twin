import assert from 'node:assert/strict';
import test from 'node:test';
import { ACCESS_EMAIL, accessMail } from '../src/access.js';

test('the request opens as an email that keeps what was typed', () => {
  const url = new URL(accessMail(' Tom & Co? 50% #1 '));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, ACCESS_EMAIL);
  assert.equal(url.hash, '');
  assert.equal(url.searchParams.get('subject'), 'Space Twin access request');
  assert.match(url.searchParams.get('body'), /Property: Tom & Co\? 50% #1\r\n$/);
});

test('spaces are not written as plus signs, which mail apps show as typed', () => {
  assert.doesNotMatch(accessMail('North Mall'), /\+/);
});
