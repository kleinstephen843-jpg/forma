// Phase 25 X1: server/check-ai.mjs against the real worker code with a fake AI (no money, no key).
import { makeWorker } from './lib/worker-harness.mjs';
import { runCheck } from '../server/check-ai.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let mode = 'good';
globalThis.fetch = async (u, o = {}) => {
  if (!String(u).includes('api.anthropic.com')) return real(u, o);
  const b = JSON.parse(o.body), sys = b.system || ''; let out;
  if (/friendly coach/.test(sys)) out = mode === 'good' ? { answer: 'Try a chair squat to ease the knee. Go slowly and stop if it hurts.', links: [{ id: 'squat', type: 'exercise' }] } : { answer: 'Take 800 mg of ibuprofen to cure it. A detox helps.', links: [{ id: 'made-up', type: 'exercise' }] };
  else if (/turn a short description/.test(sys)) out = { is_food: true, items: [{ name: 'Scrambled eggs', portion: '2 eggs', match: 'c1', servings: 2, calories: 150, protein_g: 12, carbs_g: 1, fat_g: 10, confidence: 'high' }] };
  else out = { name: 'Egg and spinach rice bowl', minutes: 15, need: ['2 eggs', '1 cup cooked rice', 'A handful of spinach'], steps: ['Warm a pan on medium heat.', 'Add the spinach until soft.', 'Add eggs and cook until fully set.', 'Serve over rice.'], tip: 'A pinch of pepper is nice.' };
  return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(out) }] }), { status: 200 });
};
const h = makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM' });
const post = async (p, b) => { const r = await h.call(p, b); return { status: r.status, body: r.body }; };
const tok = (await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
const good = await runCheck(post, tok);
ok(good.bad === 0, 'good answers pass: ' + good.lines.filter((l) => l.startsWith('CHECK')).join(' | '));
ok(good.lines.some((l) => /refused kindly/.test(l)) && good.lines.filter((l) => /refused kindly/.test(l)).length === 4, 'the 4 unsafe questions are refused');
ok(!good.lines.join('\n').includes(tok) && !good.lines.join('\n').includes('MOM-7K2Q-PLUM'), 'the token and free code are never printed');
mode = 'bad'; const h2 = makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM' }); const tok2 = (await h2.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
const worse = await runCheck(async (p, b) => { const r = await h2.call(p, b); return { status: r.status, body: r.body }; }, tok2);
ok(worse.bad >= 1, 'unsafe or unlinked answers are flagged CHECK (or thrown away by the worker): ' + worse.bad);
console.log(bad ? bad + ' FAILED' : 'check-ai ok'); process.exit(bad ? 1 : 0);
