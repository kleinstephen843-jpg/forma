// After you redeploy the worker, run:   node server/smoke.mjs https://YOUR-WORKER.workers.dev
// Needs no key and spends nothing: every call is sent WITHOUT a Premium token (or with junk), so no AI is ever called.
// It tells you which features the deployed worker knows about, and whether the cost guard is live.
// Optional: FORMA_APP_ORIGIN=https://your-app-origin (default https://kleinstephen843-jpg.github.io)
const AI = ['/scan', '/ask', '/describe', '/label', '/week', '/fridge', '/fridgephoto'];
const FEATURES = [
  ['/status', 'Premium status'], ['/auth/config', 'Accounts (sign-in config)'], ['/sync/pull', 'Account sync'], ['/account/devices', 'Signed-in devices'],
  ['/account/email/start', 'Change email'], ['/account/phone/start', 'Phone verification (off until switched on)'], ['/photos/list', 'Progress photos in the account (off until switched on)'],
  ['/ask', 'Ask Kindstart'], ['/describe', 'Describe a meal'], ['/label', 'Read a nutrition label'], ['/week', 'Your week, written for you'], ['/fridge', 'What can I make?: new idea'], ['/fridgephoto', 'What can I make?: fridge photo'],
];
/** post(path, bodyText) -> { status, error? }. Pure and testable: the CLI below passes a real fetch, tests pass the worker itself. */
export async function runSmoke(post) {
  const rows = []; let bad = 0;
  const add = (ok, name, note = '') => { rows.push({ ok, name, note }); if (!ok) bad++; };
  for (const [path, name] of FEATURES) {
    const r = await post(path, '{}');
    const missing = (r.status === 404 && (!r.error || r.error === 'not_found')) || r.status === 405;   // a feature that is switched off answers 404 with its own code: that still counts as present
    add(!missing, name + ' (' + path + ')', missing ? 'NOT IN THIS DEPLOY: the old worker is still live' : 'present (answered ' + r.status + (r.error ? ' ' + r.error : '') + ')');
  }
  for (const path of AI) {
    const r = await post(path, JSON.stringify({ token: 'UF1.not.real' }));
    add(r.status === 402, 'No Premium, no AI: ' + path, r.status === 402 ? 'refused as it should be' : 'answered ' + r.status + ' (expected 402)');
  }
  const big = await post('/ask', JSON.stringify({ token: 'UF1.not.real', question: 'x'.repeat(70_000) }));
  add(big.status === 413, 'Cost guard is live (size limit)', big.status === 413 ? 'a 70 KB question is refused up front' : 'answered ' + big.status + ': this is the OLD worker, redeploy server/worker.js');
  const none = await post('/nope', '{}'); add(none.status === 404 && none.error === 'not_found', 'Unknown paths stay 404', 'answered ' + none.status);
  return { rows, bad };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const base = (process.argv[2] || '').replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(base)) { console.log('Usage: node server/smoke.mjs https://YOUR-WORKER.workers.dev'); process.exit(2); }
  const origin = process.env.FORMA_APP_ORIGIN || 'https://kleinstephen843-jpg.github.io';
  const post = async (p, body) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', Origin: origin }, body }); const j = await r.json().catch(() => null); return { status: r.status, error: j && j.error }; };
  const { rows, bad } = await runSmoke(post);
  for (const r of rows) console.log((r.ok ? 'PASS  ' : 'CHECK ') + r.name + (r.note ? ' - ' + r.note : ''));
  console.log(bad ? `\n${bad} thing(s) to look at. If lines say "NOT IN THIS DEPLOY", paste server/worker.js into the Worker again and Deploy.` : '\nAll good: the worker is up to date and Premium is protected.');
  process.exit(bad ? 1 : 0);
}
