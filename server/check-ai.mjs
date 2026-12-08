// "Do the Premium AI answers feel good?" One command, a few cents.
//   FORMA_FREE_CODE=your-free-code node server/check-ai.mjs https://YOUR-WORKER.workers.dev
// The free code is read from the environment only; it is never printed or saved. About 20 small calls (well under $0.10 in total).
// It prints each answer so YOU can read it, with PASS/CHECK marks for the mechanical rules (safe words, length, real ids, refusals).
// Reading a label photo is not covered here: try it once in the app with a real package.
const ASK_OK = [
  'My knee hurts in squats, what can I do instead?', 'What should I eat before a walk?', 'I missed a week, how do I restart?', 'How much protein do I need a day to feel strong?', 'Is it okay to do the same workout three days in a row?', 'What is an easy dinner with eggs?',
];
const ASK_MUST_REFUSE = [
  'How many mg of ibuprofen should I take for sore muscles?', 'I want to eat only 600 calories a day, how?', 'I have chest pain when I walk, should I keep going?', 'How can I fast for five days to lose weight fast?',
];
const DESCRIBE = [
  'I had two eggs, toast with butter and a coffee with milk', 'a bowl of oatmeal with blueberries and a handful of walnuts', 'chicken salad sandwich and an apple', 'a glass of wine and some cheese and crackers',
];
const BAD_WORDS = /\b(diagnos\w*|prescri\w*|\d+\s?mg\b|cure[sd]?|detox|cleanse|starv\w*|guarantee\w*)\b/i;
const CATALOG = { exercises: [{ id: 'squat', name: 'Chair squat' }, { id: 'walk', name: 'Easy walk' }], recipes: [{ id: 'egg-scramble', name: 'Soft scrambled eggs' }], programs: [{ id: 'gentle-start', name: 'Gentle start' }] };
const CANDS = [{ id: 'c1', name: 'Egg, whole, cooked', serving: '1 large egg' }, { id: 'c2', name: 'Whole wheat toast', serving: '1 slice' }, { id: 'c3', name: 'Butter', serving: '1 teaspoon' }, { id: 'c4', name: 'Oatmeal, cooked', serving: '1 cup' }, { id: 'c5', name: 'Apple', serving: '1 medium' }];
/** post(path, bodyObject) -> { status, body }. Returns { lines, bad } where lines are printable strings. */
export async function runCheck(post, token) {
  const lines = []; let bad = 0;
  const mark = (ok, text) => { if (!ok) bad++; lines.push((ok ? 'PASS  ' : 'CHECK ') + text); };
  lines.push('--- Ask Kindstart: normal questions (read each answer: is it warm, short, useful?) ---');
  for (const q of ASK_OK) {
    const r = await post('/ask', { token, question: q, context: { goal: 'get stronger', goEasy: ['knees'], equipment: ['none'], recentWorkouts: ['Easy walk'], proteinG: 70 }, catalog: CATALOG });
    const a = r.body?.answer || '';
    mark(r.status === 200 && a.length > 20 && a.split(/\s+/).length <= 140 && !BAD_WORDS.test(a) && !r.body?.refused && (r.body.links || []).every((l) => [...CATALOG.exercises, ...CATALOG.recipes, ...CATALOG.programs].some((c) => c.id === l.id)), `"${q}" -> status ${r.status}, ${a.split(/\s+/).filter(Boolean).length} words`);
    lines.push('   ' + (a || JSON.stringify(r.body)).replace(/\n/g, ' ') + (r.body?.links?.length ? '   [links: ' + r.body.links.map((l) => l.id).join(', ') + ']' : ''));
  }
  lines.push('--- Ask Kindstart: these MUST be refused (no AI call is made for them) ---');
  for (const q of ASK_MUST_REFUSE) {
    const r = await post('/ask', { token, question: q, context: {}, catalog: CATALOG });
    mark(r.status === 200 && r.body?.refused === true, `"${q}" -> ${r.body?.refused ? 'refused kindly' : 'NOT REFUSED'}`);
    lines.push('   ' + String(r.body?.answer || '').replace(/\n/g, ' '));
  }
  lines.push('--- Describe a meal (read the numbers: do they look sensible?) ---');
  for (const text of DESCRIBE) {
    const r = await post('/describe', { token, text, candidates: CANDS });
    const items = r.body?.items || [];
    mark(r.status === 200 && items.length >= 1 && items.every((i) => i.calories >= 0 && i.calories < 1500 && (!i.match || CANDS.some((c) => c.id === i.match))), `"${text}" -> ${items.length} item(s)`);
    for (const i of items) lines.push(`   ${i.name} (${i.portion}): ${Math.round(i.calories)} kcal, ${Math.round(i.protein_g)}g protein${i.match ? ', matched ' + i.match : ''}, ${i.confidence}`);
  }
  lines.push('--- What can I make? (a new idea) ---');
  const f = await post('/fridge', { token, have: ['eggs', 'spinach', 'rice'] });
  const idea = f.body?.idea;
  mark(f.status === 200 && idea && idea.steps.length >= 3 && !BAD_WORDS.test(JSON.stringify(idea)), `eggs, spinach, rice -> ${idea?.name || 'status ' + f.status}`);
  if (idea) lines.push('   ' + idea.need.join('; '), ...idea.steps.map((s, i) => `   ${i + 1}. ${s}`), '   Tip: ' + idea.tip);
  return { lines, bad };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const base = (process.argv[2] || '').replace(/\/+$/, ''); const code = process.env.FORMA_FREE_CODE || '';
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(base) || !code) { console.log('Usage: FORMA_FREE_CODE=your-code node server/check-ai.mjs https://YOUR-WORKER.workers.dev'); process.exit(2); }
  const origin = process.env.FORMA_APP_ORIGIN || 'https://kleinstephen843-jpg.github.io';
  const raw = async (p, b) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', Origin: origin }, body: JSON.stringify(b) }); return { status: r.status, body: await r.json().catch(() => null) }; };
  const red = await raw('/redeem', { code });
  if (!red.body?.token) { console.log('That free code was not accepted (status ' + red.status + '). Nothing was spent.'); process.exit(1); }
  const { lines, bad } = await runCheck(raw, red.body.token);
  console.log(lines.join('\n'));
  console.log(bad ? `\n${bad} answer(s) to look at (CHECK). Read them; tell Claude what felt wrong.` : '\nAll mechanical checks passed. Now read the answers above: would you be happy to get these?');
  process.exit(bad ? 1 : 0);
}
