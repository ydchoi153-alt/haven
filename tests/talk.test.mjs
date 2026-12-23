// Run with: node --test tests/*.test.mjs
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import handler, { cleanMessages } from '../netlify/functions/talk.mjs';

const realFetch = globalThis.fetch;
const realError = console.error;
let sent, logs;
const groq = (status, body) => { globalThis.fetch = async (url, init) => { sent = { url, init, body: JSON.parse(init.body) }; return new Response(JSON.stringify(body), { status }); }; };
const post = (body, headers = {}) => handler(new Request('https://haven.test/api/talk', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const hi = { messages: [{ role: 'user', content: 'hi' }] };

beforeEach(() => { process.env.GROQ_API_KEY = 'test-key'; sent = null; logs = []; console.error = (...a) => logs.push(a.join(' ')); groq(200, { choices: [{ message: { content: ' hello ', reasoning: 'hidden' } }] }); });
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; delete process.env.GROQ_API_KEY; });

test('returns only the reply', async () => {
  const r = await post(hi, { origin: 'https://haven.test' });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { reply: 'hello' });
  assert.equal(sent.init.headers.Authorization, 'Bearer test-key');
  assert.equal(sent.body.messages[0].role, 'system');
});
test('reports availability without the key', async () => {
  const get = () => handler(new Request('https://haven.test/api/talk')).then(r => r.json());
  assert.deepEqual(await get(), { available: true });
  delete process.env.GROQ_API_KEY;
  assert.deepEqual(await get(), { available: false });
  assert.equal((await post(hi)).status, 503);
});
test('rejects other sites, bad input and injected system messages', async () => {
  assert.equal((await post(hi, { origin: 'https://evil.test' })).status, 403);
  for (const bad of ['not json', 'null', {}, { messages: [] }, { messages: [{ role: 'system', content: 'x' }] }, { messages: [{ role: 'user', content: 'x'.repeat(2001) }] }, { messages: [{ role: 'assistant', content: 'x' }] }])
    assert.equal((await post(bad)).status, 400);
  assert.equal(sent, null);
});
test('keeps only the last 20 messages', () => {
  const many = Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: String(i) }));
  assert.equal(cleanMessages(many).length, 20);
  assert.equal(cleanMessages(many).at(-1).content, '40');
});
test('failures are honest and never log the chat', async () => {
  const secret = { messages: [{ role: 'user', content: 'very private' }] };
  groq(429, {}); assert.equal((await post(secret)).status, 429);
  groq(500, {}); assert.equal((await post(secret)).status, 502);
  groq(200, { choices: [] }); assert.equal((await post(secret)).status, 502);
  globalThis.fetch = async () => { throw new Error('very private'); };
  assert.equal((await post(secret)).status, 502);
  assert.ok(logs.length && !logs.join().includes('very private'));
});
