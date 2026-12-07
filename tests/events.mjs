// Worker /event and /stats behind a flag, with a fake KV. Run: node tests/events.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';   // a bare C:\ path cannot be imported on Windows (LB13)
const d = mkdtempSync(join(tmpdir(), 'w-'));
writeFileSync(join(d, 'worker.mjs'), readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8'));
const w = (await import(pathToFileURL(join(d, 'worker.mjs')).href)).default;
const store = new Map();
const kv = { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); } };
const base = { APP_URL: 'https://x.github.io/forma/', FORMA_KV: kv };
const call = async (env, path, body) => {
  const r = await w.fetch(new Request('https://w.dev' + path, { method: 'POST', headers: { Origin: 'https://x.github.io', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env);
  return r.json();
};
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok((await call(base, '/event', { step: 'quiz_start' })).ok === false && store.size === 0, 'off by default stores nothing');
const on = { ...base, EVENTS_ENABLED: 'true', STATS_TOKEN: 'a-long-secret-token-1234' };
await call(on, '/event', { step: 'quiz_start' }); await call(on, '/event', { step: 'quiz_start' });
ok((await call(on, '/event', { step: 'email_me' })).error === 'bad_step', 'unknown step rejected');
ok((await call(on, '/stats', { token: 'nope' })).error === 'forbidden', 'stats needs token');
ok((await call(base, '/stats', { token: '' })).error === 'forbidden', 'stats closed without STATS_TOKEN');
const s = await call(on, '/stats', { token: on.STATS_TOKEN, days: 1 });
ok(Object.values(s.days)[0].quiz_start === 2, 'counts add up');
ok([...store.keys()].every((k) => k.startsWith('ev:') || k.startsWith('rl:')), 'only counters stored');
console.log(bad ? 'events FAILED' : 'events ok'); process.exit(bad ? 1 : 0);
