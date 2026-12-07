// Worker friend codes behind a flag, fake KV. Run: node tests/referral.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';   // a bare C:\ path cannot be imported on Windows (LB13)
const d = mkdtempSync(join(tmpdir(), 'w-'));
writeFileSync(join(d, 'worker.mjs'), readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8'));
const w = (await import(pathToFileURL(join(d, 'worker.mjs')).href)).default;
const store = new Map();
const kv = { get: async (k, t) => { const v = store.get(k) ?? null; return v && t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); } };
const base = { APP_URL: 'https://x.github.io/forma/', FORMA_KV: kv, TOKEN_SECRET: 'x'.repeat(32) };
const call = async (env, path, body) => (await w.fetch(new Request('https://w.dev' + path, { method: 'POST', headers: { Origin: 'https://x.github.io', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env)).json();
// Build a member token the same way the worker does (UF1 = HMAC over the body).
const b64u = (b) => Buffer.from(b).toString('base64url');
const body = b64u(JSON.stringify({ cid: 'cus_1', iat: Date.now() }));
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(base.TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const member = `UF1.${body}.${b64u(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)))}`;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok((await call(base, '/referral/create', { token: member })).ok === false && store.size === 0, 'off by default');
const on = { ...base, REFERRALS_ENABLED: 'true' };
ok((await call(on, '/referral/create', { token: 'nope' })).error === 'members_only', 'needs a member token');
const c1 = await call(on, '/referral/create', { token: member });
ok(/^FRIEND-[A-Z2-9]{6}$/.test(c1.code), 'code shape');
await call(on, '/referral/create', { token: member }); await call(on, '/referral/create', { token: member });
ok((await call(on, '/referral/create', { token: member })).error === 'enough_codes', 'max 3 codes');
ok((await call(on, '/referral/use', { code: c1.code.toLowerCase() })).ok === true, 'code works once');
ok((await call(on, '/referral/use', { code: c1.code })).error === 'bad_code', 'code cannot be reused');
ok((await call(on, '/referral/use', { code: 'FRIEND-ZZZZZZ' })).error === 'bad_code', 'unknown code');
console.log(bad ? 'referral FAILED' : 'referral ok'); process.exit(bad ? 1 : 0);
