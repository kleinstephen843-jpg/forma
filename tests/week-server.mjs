// Phase 24 W5 (server): "Your week, written for you". Fake AI; proves access, one-call-per-week cache, week validation, tweak ids can't be invented, unsafe/shaming notes thrown away, caps, refunds.
import { makeWorker } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let aiCalls = []; let aiStatus = 200;
let aiReply = { note: 'You moved on 3 days last week and logged water on 5. Lovely rhythm. This week, try a ten minute walk after dinner. Want me to make Wednesday a rest day?', tweak: 'rest:2026-12-09' };
globalThis.fetch = async (u, o = {}) => {
  if (String(u).includes('api.anthropic.com')) { aiCalls.push(JSON.parse(o.body)); return aiStatus === 200 ? new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(aiReply) }] }), { status: 200 }) : new Response('{}', { status: aiStatus }); }
  return real(u, o);
};
const mk = (x = {}) => makeWorker({ ANTHROPIC_API_KEY: 'k', FREE_CODES: 'MOM-7K2Q-PLUM', ...x });
const tokenOf = async (h) => (await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token;
const ws = (off = 0) => new Date(Date.now() - off * 86400000).toISOString().slice(0, 10);
const week = (o = {}) => ({ weekStart: ws(3), workouts: 3, minutes: 90, activities: 2, activityMinutes: 40, proteinDays: 4, waterDays: 5, showed: 6, streak: 5, goal: 'get stronger', goEasy: ['knees'], wins: [{ name: 'Goblet squat', gainKg: 2 }], ...o });
const tw = [{ id: 'rest:2026-12-09', label: 'Make Wednesday a rest day' }, { id: 'routine:r1:2026-12-10', label: 'Put "Leg day" on Thursday' }];
{
  const h = mk(); const tok = await tokenOf(h);
  ok((await h.call('/week', { week: week(), tweaks: tw })).status === 402, 'no token: Premium required');
  ok((await h.call('/week', { token: 'UF1.x.y', week: week() })).status === 402, 'bad token refused');
  ok((await h.call('/week', { token: tok, week: week({ weekStart: '1999-01-04' }) })).status === 400, 'made-up old week refused');
  ok((await h.call('/week', { token: tok, week: week({ weekStart: 'nope' }) })).status === 400, 'garbage week refused');
  ok(aiCalls.length === 0, 'AI never called without access or with a bad week');
  const r = await h.call('/week', { token: tok, week: week(), tweaks: tw });
  ok(r.status === 200 && /rhythm/.test(r.body.note) && r.body.tweak === 'rest:2026-12-09' && r.body.cached === false, 'note and a real tweak id: ' + JSON.stringify(r.body));
  const b = aiCalls.at(-1); ok(b.model === 'claude-haiku-5-5' && b.max_tokens <= 2000 && b.thinking?.type === 'disabled' && !JSON.stringify(b).includes(tok), 'cheap model, capped, token never sent');
  const again = await h.call('/week', { token: tok, week: week(), tweaks: tw });
  ok(again.body.cached === true && again.body.note === r.body.note && aiCalls.length === 1, 'second ask for the same week is free (cached, one AI call)');
}
{ // a tweak the app never offered is dropped; unsafe or shaming notes are thrown away and refunded
  const h = mk(); const tok = await tokenOf(h);
  aiReply = { note: 'Good week. Try a short walk.', tweak: 'delete:everything' };
  const r = await h.call('/week', { token: tok, week: week(), tweaks: tw }); ok(r.status === 200 && r.body.tweak === '', 'invented tweak id dropped');
  for (const note of ['You should take 500 mg of magnesium.', 'Try eating only 800 calories a day.', 'You failed to hit your goal, you were lazy.', 'I fainted']) {
    const h2 = mk(); const t2 = await tokenOf(h2); aiReply = { note, tweak: '' };
    const x = await h2.call('/week', { token: t2, week: week() }); ok(x.status === 502, 'thrown away: ' + note);
  }
  aiReply = { note: 'word '.repeat(300), tweak: '' }; const h3 = mk(); const t3 = await tokenOf(h3);
  const l = await h3.call('/week', { token: t3, week: week() }); ok(l.body.note.split(' ').length <= 90, 'note cut to 90 words');
}
{ // caps + refund + hygiene
  aiReply = { note: 'A calm, good week. Keep it friendly.', tweak: '' };
  const h = mk({ DAILY_WEEKNOTES_PER_USER: '2' }); const tok = await tokenOf(h);
  ok((await h.call('/week', { token: tok, week: week({ weekStart: ws(3) }) })).status === 200 && (await h.call('/week', { token: tok, week: week({ weekStart: ws(10) }) })).status === 200, 'two different weeks');
  ok((await h.call('/week', { token: tok, week: week({ weekStart: ws(17) }) })).body.error === 'daily_limit', 'cycling weeks is capped');
  ok((await h.call('/week', { token: tok, week: week({ weekStart: ws(3) }) })).status === 200, 'an already-written week still opens');
  const h2 = mk({ DAILY_WEEKNOTES_PER_USER: '1' }); const t2 = await tokenOf(h2); aiStatus = 500;
  ok((await h2.call('/week', { token: t2, week: week() })).status === 502, 'AI failure is a plain error'); aiStatus = 200;
  ok((await h2.call('/week', { token: t2, week: week() })).status === 200, 'failed call was refunded');
  aiCalls = []; const h3 = mk(); const t3 = await tokenOf(h3);
  await h3.call('/week', { token: t3, week: week({ goal: 'x'.repeat(500) + '<b>', goEasy: Array(50).fill('knees'), wins: [{ name: '<i>x' }] }), tweaks: Array(30).fill({ id: 'rest:a', label: 'y<b>' }).concat([{ id: 'bad id!', label: 'z' }]) });
  const c = aiCalls[0]?.messages[0].content || ''; ok(c.length < 2500 && !c.includes('<b>') && !c.includes('<i>') && !c.includes('bad id'), 'inputs bounded, tags stripped, bad ids dropped, length ' + c.length);
}
globalThis.fetch = real;
console.log(bad ? bad + ' FAILED' : 'week-server OK'); process.exit(bad ? 1 : 0);
