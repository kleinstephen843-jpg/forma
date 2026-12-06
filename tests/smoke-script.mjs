// Phase 25 X3: server/smoke.mjs against the real worker code (must be all PASS) and against a pretend OLD worker (must flag it).
import { makeWorker } from './lib/worker-harness.mjs';
import { runSmoke } from '../server/smoke.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker({ ANTHROPIC_API_KEY: 'k' });
const fresh = await runSmoke(async (p, body) => { const r = await h.call(p, null, { raw: body }); return { status: r.status, error: r.body?.error }; });
ok(fresh.bad === 0, 'current worker passes: ' + JSON.stringify(fresh.rows.filter((r) => !r.ok)));
ok(fresh.rows.length >= 20, 'checks a real list of routes: ' + fresh.rows.length);
const OLD_404 = new Set(['/fridgephoto', '/fridge', '/week', '/label']);
const old = await runSmoke(async (p, body) => { if (OLD_404.has(p)) return { status: 404, error: 'not_found' }; const r = await h.call(p, null, { raw: body.length > 60000 ? '{"token":"x"}' : body }); return { status: r.status, error: r.body?.error }; });
ok(old.bad >= 5 && old.rows.some((r) => !r.ok && /fridgephoto/.test(r.name) && /OLD worker|NOT IN THIS DEPLOY/.test(r.note)), 'an old worker is flagged with a plain reason: ' + old.bad);
ok(old.rows.some((r) => !r.ok && /Cost guard/.test(r.name) && /OLD worker/.test(r.note)), 'a worker without the guard is flagged');
console.log(bad ? bad + ' FAILED' : 'smoke-script ok'); process.exit(bad ? 1 : 0);
