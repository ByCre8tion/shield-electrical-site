/* Offline tests for the chat function: no API key, no network. A stub stands in for the Claude client.
   Run with `npm test` inside functions/. */
import assert from 'node:assert/strict';
import { handle, setClient, resetLimits, tidy, readMessages, SYSTEM } from './index.js';

const SITE = 'https://shield-electrical-az.web.app';
let calls = [];
let reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Yes, we install EV chargers.' }] };
setClient({ beta: { messages: { create: async (p) => { calls.push(p); if (reply instanceof Error) throw reply; return reply; } } } });

function req({ method = 'POST', origin = SITE, referer, ip = '1.1.1.1', body } = {}) {
  const h = { origin: origin ?? undefined, referer, 'x-forwarded-for': ip };
  return { method, body, ip, get: (k) => h[k.toLowerCase()] };
}
function res() {
  const r = { code: 0, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.send = (b) => { r.body = b; return r; };
  r.set = (k, v) => { r.headers[k] = v; return r; };
  return r;
}
const ask = (text, extra = {}) => ({ body: { messages: [{ role: 'user', content: text }] }, ...extra });
const run = async (o) => { const r = res(); await handle(req(o), r); return r; };
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok', name); };

await test('answers a normal question with the right request', async () => {
  calls = []; resetLimits();
  const r = await run(ask('Do you install EV chargers?'));
  assert.equal(r.code, 200);
  assert.equal(r.body.text, 'Yes, we install EV chargers.');
  const p = calls[0];
  assert.equal(p.model, 'claude-opus-5-5');
  assert.deepEqual(p.betas, ['server-side-fallback-2026-07-01']);
  assert.equal(p.fallbacks, 'default');
  assert.equal(p.output_config.effort, 'low');
  assert.equal(p.thinking, undefined);
  assert.equal(p.system[0].cache_control.type, 'ephemeral');
  assert.ok(p.system[0].text.includes('ROC #366080'));
  assert.equal(r.headers['Access-Control-Allow-Origin'], SITE);
});

await test('knowledge is loaded into the system prompt', async () => {
  assert.ok(SYSTEM.includes('KNOWLEDGE') && SYSTEM.includes('BLOG GUIDES') && SYSTEM.length > 15000);
});

await test('rejects other sites, allows a matching referer', async () => {
  resetLimits();
  assert.equal((await run(ask('hi', { origin: 'https://evil.example' }))).code, 403);
  assert.equal((await run(ask('hi', { origin: null }))).code, 403);
  assert.equal((await run(ask('hi', { origin: null, referer: `${SITE}/services/` }))).code, 200);
  assert.equal((await run(ask('hi', { origin: 'http://localhost:4830' }))).code, 200);
});

await test('only POST, preflight answered', async () => {
  assert.equal((await run({ method: 'GET' })).code, 405);
  assert.equal((await run({ method: 'OPTIONS' })).code, 204);
});

await test('validates the conversation', async () => {
  resetLimits();
  const bad = [undefined, {}, { messages: [] }, { messages: 'hi' }, { messages: [{ role: 'system', content: 'x' }] },
    { messages: [{ role: 'user', content: '' }] }, { messages: [{ role: 'user', content: 'x'.repeat(801) }] },
    { messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello' }] }, { messages: [{ role: 'user', content: 5 }] }];
  for (const body of bad) assert.equal((await run({ body })).code, 400, JSON.stringify(body));
  const long = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `turn ${i} ${'a'.repeat(i % 2 ? 1000 : 10)}` }));
  long.push({ role: 'user', content: 'last' });
  const m = readMessages({ messages: long });
  assert.ok(m.length <= 12 && m[0].role === 'user' && m.at(-1).content === 'last');
  assert.ok(m.every((x) => x.content.length <= 800));
});

await test('rate limits one visitor', async () => {
  resetLimits();
  for (let i = 0; i < 20; i++) assert.equal((await run(ask('q', { ip: '9.9.9.9' }))).code, 200);
  assert.equal((await run(ask('q', { ip: '9.9.9.9' }))).code, 429);
  assert.equal((await run(ask('q', { ip: '8.8.8.8' }))).code, 200);
});

await test('removes dashes but keeps link slugs', async () => {
  assert.equal(tidy('We do it — fast. A 24-hour check-up.'), 'We do it, fast. A 24 hour check up.');
  assert.equal(tidy('See [EV charger installation](/services/ev-charging/) or [check-ups](/blog/why-does-my-breaker-keep-tripping/).'),
    'See [EV charger installation](/services/ev-charging/) or [check ups](/blog/why-does-my-breaker-keep-tripping/).');
  assert.equal(tidy('Call (480) 392-1001 - any time.'), 'Call (480) 392 1001, any time.');
  assert.equal(tidy('- one\n- two'), 'one\ntwo');
});

await test('refusal and empty answers fall back to the phone number', async () => {
  resetLimits();
  reply = { stop_reason: 'refusal', content: [] };
  assert.match((await run(ask('x'))).body.text, /392 1001/);
  reply = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }] };
  assert.match((await run(ask('x'))).body.text, /392 1001/);
});

await test('API failure returns 503 so the widget uses its local answers', async () => {
  resetLimits();
  reply = new Error('boom');
  assert.equal((await run(ask('x'))).code, 503);
});

console.log(`${n} tests passed`);
