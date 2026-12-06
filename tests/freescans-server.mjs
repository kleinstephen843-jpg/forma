// Y1: "Try 3 scans free". Real worker code, fake AI.
import { makeWorker } from './lib/worker-harness.mjs';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let aiCalls = 0, aiStatus = 200, lastBody = null;
globalThis.fetch = async (u, o = {}) => {
  if (String(u).includes('api.anthropic.com')) { aiCalls++; lastBody = JSON.parse(o.body); return aiStatus === 200 ? new Response(JSON.stringify({ stop_reason: 'end_turn', model: 'm', content: [{ type: 'text', text: JSON.stringify({ is_food: true, meal_title: 'Toast', items: [], notes: '' }) }] }), { status: 200 }) : new Response('{}', { status: aiStatus }); }
  return real(u, o);
};
const IMG = 'data:image/jpeg;base64,' + Buffer.from('fake').toString('base64');
const dev = (n) => n.toString(16).padStart(32, '0');
const mk = (x = {}) => makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM', ...x });
const scan = (h, d, ip) => h.call('/scan', { image: IMG, freeDevice: d }, ip ? { ip } : {});

{ // switch OFF (the default) = exactly today's behavior
  const h = mk();
  ok((await h.call('/free-scans', {})).body.enabled === false, 'config says off');
  const r = await scan(h, dev(1)); ok(r.status === 402 && r.body.error === 'premium_required' && aiCalls === 0, 'off: a stranger is refused, no AI call: ' + r.status);
  ok(mk({ FREE_SCANS_ENABLED: 'false' }) && (await mk({ FREE_SCANS_ENABLED: 'false' }).call('/free-scans', {})).body.enabled === false, 'false = off');
}
{ // ON: three scans per device, then Premium
  const h = mk({ FREE_SCANS_ENABLED: 'true' });
  const c = (await h.call('/free-scans', { device: dev(2) })).body; ok(c.enabled && c.total === 3 && c.left === 3, 'config: 3 left ' + JSON.stringify(c));
  for (let i = 0; i < 3; i++) { const r = await scan(h, dev(2)); ok(r.status === 200 && r.body.freeScansLeft === 2 - i, 'free scan ' + i + ': ' + r.status + ' left ' + r.body?.freeScansLeft); }
  ok(aiCalls === 3, 'AI called 3 times');
  const r4 = await scan(h, dev(2)); ok(r4.status === 402 && r4.body.error === 'free_scans_used' && aiCalls === 3, 'the 4th is refused with no AI call');
  ok((await h.call('/free-scans', { device: dev(2) })).body.left === 0, 'config: 0 left');
  const o = await scan(h, dev(3), '2.2.2.2'); ok(o.status === 200, 'another device still gets its own 3');
}
{ // reuse after 3: a fresh day or month does not give more
  const h = mk({ FREE_SCANS_ENABLED: 'true', FREE_SCANS_PER_IP: '99' }); h.setDay('2026-12-10');
  for (let i = 0; i < 3; i++) await scan(h, dev(4));
  h.setDay('2027-02-01'); ok((await scan(h, dev(4))).status === 402, 'still refused months later');
}
{ // IP limit
  const h = mk({ FREE_SCANS_ENABLED: 'true', FREE_SCANS_PER_IP: '4' }); let okc = 0, last;
  for (let n = 10; n < 16; n++) { last = await scan(h, dev(n), '9.9.9.9'); if (last.status === 200) okc++; }
  ok(okc === 4 && last.status === 429 && last.body.error === 'free_limit', 'IP limited to 4: ' + okc + ' ' + last.status);
  ok((await scan(h, dev(40), '8.8.8.8')).status === 200, 'another IP is fine');
}
{ // spend ceiling, and failed scans are given back
  const h = mk({ FREE_SCANS_ENABLED: 'true', GLOBAL_DAILY_MICRO: '40000' }); h.setDay('2026-12-10');
  ok((await scan(h, dev(50))).status === 200 && (await scan(h, dev(51))).status === 200, 'two fit under the ceiling');
  const n = aiCalls, r = await scan(h, dev(52)); ok(r.status === 429 && r.body.error === 'busy' && aiCalls === n, 'ceiling stops the next, no AI call');
  const h2 = mk({ FREE_SCANS_ENABLED: 'true' }); aiStatus = 500;
  for (let i = 0; i < 5; i++) ok((await scan(h2, dev(60))).status !== 200, 'AI down');
  aiStatus = 200; ok((await scan(h2, dev(60))).status === 200, 'failed scans were not counted'); 
  ok((await h2.call('/scan', { image: 'data:image/png;base64,AA', freeDevice: dev(61) })).status === 400, 'bad image refused');
  ok((await h2.call('/free-scans', { device: dev(61) })).body.left === 3, 'a bad request cost nothing');
}
{ // bad ids, tokens and the other routes
  const h = mk({ FREE_SCANS_ENABLED: 'true' });
  ok((await scan(h, 'short')).status === 402 && (await scan(h, undefined)).status === 402, 'a bad or missing device id gets nothing');
  ok((await h.call('/scan', { image: IMG, freeDevice: dev(70), token: 'UF1.bad.token' })).status === 402, 'a bad token is not a free scan');
  for (const r of ['/ask', '/describe', '/label', '/week', '/fridge', '/fridgephoto']) ok((await h.call(r, { freeDevice: dev(71), question: 'hello there', text: 'eggs', image: IMG, have: ['eggs'], week: {}, ids: ['eggs'] })).status === 402, r + ' stays Premium');
  const mom = (await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
  ok((await h.call('/scan', { image: IMG, token: mom, freeDevice: dev(72) })).body.freeScansLeft === undefined, 'a member scan is not a free scan');
}
{ // thinking stays disabled / room for output
  const src = readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8');
  ok(lastBody && lastBody.max_tokens >= 16000, 'scan keeps real max_tokens room');
  ok(/FREE_SCANS_ENABLED/.test(src), 'switch documented');
}
console.log(bad ? bad + ' FAILED' : 'freescans-server ok'); process.exit(bad ? 1 : 0);
