import assert from 'node:assert/strict';
import test from 'node:test';
import { requestAccess } from '../src/access.js';

const reply = (status, body) => async () => new Response(JSON.stringify(body), { status });

test('a request carries the key, the email and the property', async () => {
  let sent;
  await requestAccess({ email: 'a@b.co', property: 'Mall' }, { key: 'k', post: async (url, init) => { sent = { url, ...JSON.parse(init.body) }; return reply(200, { success: true })(); } });
  assert.equal(sent.url, 'https://api.web3forms.com/submit');
  assert.deepEqual([sent.access_key, sent.email, sent.property, sent.botcheck], ['k', 'a@b.co', 'Mall', false]);
});

test('it never counts as sent unless the service accepted it', async () => {
  const form = { email: 'a@b.co', property: '' };
  await assert.rejects(requestAccess(form, { key: 'k', post: reply(400, { success: false, message: 'Bad key' }) }), /Bad key/);
  await assert.rejects(requestAccess(form, { key: 'k', post: reply(200, { success: false }) }));
  await assert.rejects(requestAccess(form, { key: 'k', post: async () => new Response('<html>', { status: 200 }) }));
  await assert.rejects(requestAccess(form, { key: 'k', post: async () => { throw new TypeError('offline'); } }), /offline/);
});
