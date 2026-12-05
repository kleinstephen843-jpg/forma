// Runs the REAL server/worker.js in Node with an in-memory KV and a fake email sender that captures codes.
// Usage: const h = makeWorker(); await h.call('/auth/start', {email}); const code = h.lastCode(email);
import worker from '../../server/worker.js';
export const APP = 'https://app.example.test';
export function makeKV() {
  const m = new Map();
  const live = (k) => { const r = m.get(k); if (!r) return null; if (r.exp && r.exp <= Date.now()) { m.delete(k); return null; } return r; };
  return {
    _m: m,
    async get(k, type) { const r = live(k); if (!r) return null; return type === 'json' ? JSON.parse(r.v) : r.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), exp: o.expirationTtl ? Date.now() + o.expirationTtl * 1000 : 0 }); },
    async delete(k) { m.delete(k); },
    keys() { return [...m.keys()].filter((k) => live(k)); },
    expireAll(prefix) { for (const [k, r] of m) if (k.startsWith(prefix)) r.exp = Date.now() - 1; },
  };
}
export function makeWorker(extra = {}) {
  const sent = [];
  const env = { APP_URL: APP + '/forma/', TOKEN_SECRET: 'test-secret-test-secret-test-secret-1234', MAIL_FROM: 'FORMA <hi@example.test>',
    FORMA_KV: makeKV(), EMAIL: { async send(m) { sent.push(m); } }, ...extra };
  async function call(path, body, { ip = '1.1.1.1', origin = APP, raw } = {}) {
    const req = new Request('https://worker.example.test' + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: raw ?? JSON.stringify(body || {}) });
    const res = await worker.fetch(req, env);
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const lastCode = (email) => { const m = [...sent].reverse().find((x) => x.to === String(email).toLowerCase()); return m ? /(\d{6}) is your/.exec(m.subject)[1] : null; };
  return { env, call, sent, lastCode, kv: env.FORMA_KV };
}
// Sign in helper: returns { session, ...verify body }
export async function signIn(h, email, ip) {
  const s = await h.call('/auth/start', { email }, { ip });
  if (s.status !== 200) throw new Error('start failed ' + s.status);
  const v = await h.call('/auth/verify', { email, code: h.lastCode(email) }, { ip });
  if (v.status !== 200) throw new Error('verify failed ' + v.status);
  return v.body;
}
