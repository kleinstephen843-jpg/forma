// Phase 24 W9: cost and abuse guard on every AI route. Real worker code, fake AI.
import { makeWorker } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let aiCalls = 0, aiStatus = 200;
globalThis.fetch = async (u, o = {}) => {
  if (String(u).includes('api.anthropic.com')) { aiCalls++; return aiStatus === 200 ? new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ answer: 'Try a chair squat.', links: [] }) }] }), { status: 200 }) : new Response('{}', { status: aiStatus }); }
  return real(u, o);
};
const mk = (x = {}) => makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM', ...x });
const tokenOf = async (h) => (await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
const IMG = 'data:image/jpeg;base64,' + Buffer.from('fake').toString('base64');
const ROUTES = { '/scan': { image: IMG }, '/ask': { question: 'What can I eat before a walk?', context: {}, catalog: {} }, '/describe': { text: 'two eggs and toast', candidates: [] },
  '/label': { image: IMG }, '/week': { week: {}, tweaks: [] }, '/fridge': { have: ['eggs', 'rice'] }, '/fridgephoto': { image: IMG, ids: ['eggs', 'milk', 'rice', 'oats', 'beans'] } };
{ // a non-member can reach no AI route, and the AI is never called
  const h = mk();
  for (const [r, b] of Object.entries(ROUTES)) {
    ok((await h.call(r, { ...b })).status === 402, r + ': no token refused');
    ok((await h.call(r, { ...b, token: 'UF1.bad.token' })).status === 402, r + ': bad token refused');
    ok((await h.call(r, { ...b, token: 'FA1.bad.token' })).status === 402, r + ': an account session is not a Premium token');
  }
  ok(aiCalls === 0, 'AI never called for a non-member');
  ok(h.env.FORMA_KV.keys().filter((k) => k.startsWith('spend:')).length === 0, 'nothing is counted for a non-member');
  const rv = mk({ FREE_CODES: '' }); const hh = mk(); const tok = await tokenOf(hh); rv.env.FORMA_KV._m.clear();
  ok((await rv.call('/ask', { ...ROUTES['/ask'], token: tok })).status === 402, 'a revoked free code is refused');
}
{ // a member cannot pass the monthly budget (set tiny here: room for 2 asks at 450 each)
  const h = mk({ MEMBER_MONTHLY_MICRO: '1000' }); const tok = await tokenOf(h); h.setDay('2026-12-10');
  for (let i = 0; i < 2; i++) ok((await h.call('/ask', { ...ROUTES['/ask'], token: tok })).status === 200, 'ask ' + i + ' inside the budget');
  const n = aiCalls; const x = await h.call('/ask', { ...ROUTES['/ask'], token: tok });
  ok(x.status === 429 && x.body.error === 'monthly_limit' && aiCalls === n, 'the 3rd ask is stopped before the AI');
  ok((await h.call('/scan', { ...ROUTES['/scan'], token: tok })).status === 429, 'a scan (20,000) does not fit either');
  h.setDay('2027-01-02'); ok((await h.call('/ask', { ...ROUTES['/ask'], token: tok })).status === 200, 'a new month starts fresh');
}
{ // the real default: scans can not cost one member more than the monthly ceiling ($2.50 = 125 scans)
  const h = mk({ DAILY_SCANS_PER_USER: '9999', DAILY_SCANS_TOTAL: '9999', GLOBAL_DAILY_MICRO: '999999999' }); const tok = await tokenOf(h); h.setDay('2026-12-10'); let okScans = 0;
  for (let i = 0; i < 130; i++) { const r = await h.call('/scan', { image: IMG, token: tok }); if (r.status === 200 || r.status === 502 || r.status === 422) okScans++; else if (r.body?.error === 'monthly_limit') break; }
  ok(okScans === 125, 'exactly 125 scans fit in the default $2.50 month: ' + okScans);
}
{ // global daily ceiling
  const h = mk({ GLOBAL_DAILY_MICRO: '900' }); const t1 = await tokenOf(h); h.setDay('2026-12-10');
  ok((await h.call('/ask', { ...ROUTES['/ask'], token: t1 })).status === 200 && (await h.call('/ask', { ...ROUTES['/ask'], token: t1 })).status === 200, 'two asks fit under the ceiling');
  const n = aiCalls; const x = await h.call('/ask', { ...ROUTES['/ask'], token: t1 }); ok(x.status === 429 && x.body.error === 'busy' && aiCalls === n, 'the ceiling stops the next one with no AI call');
  h.setDay('2026-12-11'); ok((await h.call('/ask', { ...ROUTES['/ask'], token: t1 })).status === 200, 'it resets the next day');
}
{ // a failed call is refunded, so errors never eat the member's budget
  const h = mk({ MEMBER_MONTHLY_MICRO: '1000' }); const tok = await tokenOf(h); aiStatus = 500;
  for (let i = 0; i < 6; i++) ok((await h.call('/ask', { ...ROUTES['/ask'], token: tok })).status !== 200, 'AI down ' + i);
  aiStatus = 200; ok((await h.call('/ask', { ...ROUTES['/ask'], token: tok })).status === 200, 'budget intact after failures');
  ok((await h.call('/fridgephoto', { token: tok, image: 'data:image/png;base64,AA', ids: ['eggs'] })).status === 400, 'a bad request is refused');
  ok(Number(await h.env.FORMA_KV.get('spend:' + new Date().toISOString().slice(0, 7) + ':free:MOM-7K2Q-PLUM')) === 450, 'only the successful ask is counted');
}
{ // size limits
  const h = mk(); const tok = await tokenOf(h);
  const big = await h.call('/ask', { token: tok, question: 'x'.repeat(70_000) }); ok(big.status === 413, 'a 70 KB text request is refused: ' + big.status);
  const huge = await h.call('/scan', { token: tok, image: 'data:image/jpeg;base64,' + 'A'.repeat(7_000_000) }); ok(huge.status === 413, 'a 7 MB photo request is refused');
  ok((await h.call('/ask', null, { raw: 'null' })).status === 400, 'a null body is refused');
}
console.log(bad ? bad + ' FAILED' : 'spend-guard ok'); process.exit(bad ? 1 : 0);
