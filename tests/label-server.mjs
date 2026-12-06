// Phase 24 W4 (server): read a nutrition label. Fake AI; proves access, image checks, caps, refunds, "-1 means unreadable", no guessing, injection hygiene.
import { makeWorker } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let aiCalls = []; let aiStatus = 200;
let aiReply = { is_label: true, name: 'Oat crunch bar', serving: '1 bar (40 g)', servings_per_container: 6, calories: 160, protein_g: 4, carbs_g: 26, fat_g: 5, fiber_g: 3, sugar_g: 9, sodium_mg: 110, note: '' };
globalThis.fetch = async (u, o = {}) => {
  if (String(u).includes('api.anthropic.com')) { aiCalls.push(JSON.parse(o.body)); return aiStatus === 200 ? new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(aiReply) }] }), { status: 200 }) : new Response('{}', { status: aiStatus }); }
  return real(u, o);
};
const mk = (x = {}) => makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM', ...x });
const tokenOf = async (h) => (await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
const IMG = 'data:image/jpeg;base64,' + Buffer.from('fake-jpeg-bytes-generated-in-code').toString('base64');
{
  const h = mk(); const tok = await tokenOf(h);
  ok((await h.call('/label', { image: IMG })).status === 402, 'no token: Premium required');
  ok((await h.call('/label', { token: 'UF1.x.y', image: IMG })).status === 402, 'bad token refused');
  ok((await h.call('/label', { token: tok, image: 'data:image/png;base64,AAAA' })).status === 400, 'only jpeg accepted');
  ok((await h.call('/label', { token: tok, image: 'data:image/jpeg;base64,' + 'A'.repeat(6_000_000) })).status === 413, 'huge photo refused');
  ok(aiCalls.length === 0, 'AI never called without access or with a bad photo');
  const r = await h.call('/label', { token: tok, image: IMG });
  ok(r.status === 200 && r.body.is_label && r.body.complete && r.body.calories === 160 && r.body.protein_g === 4 && r.body.serving === '1 bar (40 g)', 'numbers returned as printed: ' + JSON.stringify(r.body));
  ok(r.body.labelsLeftToday === 14, 'count left');
  const b = aiCalls.at(-1); ok(b.model === 'claude-haiku-5-5' && b.max_tokens <= 2000 && b.thinking?.type === 'disabled', 'cheap model, capped tokens');
  ok(/never guess|Do not estimate/i.test(b.system) && !JSON.stringify(b).includes(tok), 'prompt says read only, token never sent');
}
{ // unreadable numbers stay unreadable (-1), absurd numbers are dropped, never guessed
  const h = mk(); const tok = await tokenOf(h);
  aiReply = { ...aiReply, protein_g: -1, fat_g: 99999, calories: 150 };
  const r = await h.call('/label', { token: tok, image: IMG });
  ok(r.body.protein_g === -1 && r.body.fat_g === -1 && r.body.complete === false && r.body.is_label === true, 'unreadable and absurd numbers are -1, label not complete');
  aiReply = { is_label: false, name: '', serving: '', servings_per_container: -1, calories: -1, protein_g: -1, carbs_g: -1, fat_g: -1, fiber_g: -1, sugar_g: -1, sodium_mg: -1, note: 'not a label' };
  const n = await h.call('/label', { token: tok, image: IMG }); ok(n.status === 200 && n.body.is_label === false && n.body.complete === false, 'not a label is said plainly');
  aiReply = { is_label: true, name: 'X<b>', serving: 's', servings_per_container: 1, calories: 100, protein_g: 1, carbs_g: 1, fat_g: 1, fiber_g: -1, sugar_g: -1, sodium_mg: -1, note: 'ok' };
  ok(!(await h.call('/label', { token: tok, image: IMG })).body.name.includes('<'), 'tags stripped from text');
}
{ // caps + refund
  const h = mk({ DAILY_LABELS_PER_USER: '2', DAILY_LABELS_TOTAL: '9' }); const tok = await tokenOf(h);
  ok((await h.call('/label', { token: tok, image: IMG })).status === 200 && (await h.call('/label', { token: tok, image: IMG })).status === 200, 'two allowed');
  const over = await h.call('/label', { token: tok, image: IMG }); ok(over.status === 429 && over.body.error === 'daily_limit', 'daily cap enforced');
  const h2 = mk({ DAILY_LABELS_PER_USER: '1' }); const t2 = await tokenOf(h2); aiStatus = 500;
  ok((await h2.call('/label', { token: t2, image: IMG })).status === 502, 'AI failure is a plain error');
  aiStatus = 200; ok((await h2.call('/label', { token: t2, image: IMG })).status === 200, 'failed call was refunded');
  const h3 = mk({ DAILY_LABELS_TOTAL: '1' }); const t3 = await tokenOf(h3); await h3.call('/label', { token: t3, image: IMG });
  ok((await h3.call('/label', { token: t3, image: IMG })).body.error === 'busy', 'global ceiling enforced');
}
globalThis.fetch = real;
console.log(bad ? bad + ' FAILED' : 'label-server OK'); process.exit(bad ? 1 : 0);
