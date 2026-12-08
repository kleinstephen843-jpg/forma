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
/** In-memory stand-in for an R2 bucket (put/get/list/delete). */
export function makeR2() {
  const m = new Map();
  return {
    _m: m,
    async put(k, v, o = {}) { m.set(k, { bytes: new Uint8Array(v), httpMetadata: o.httpMetadata || {} }); },
    async get(k) { const r = m.get(k); return r ? { httpMetadata: r.httpMetadata, async arrayBuffer() { return r.bytes.buffer.slice(r.bytes.byteOffset, r.bytes.byteOffset + r.bytes.byteLength); } } : null; },
    async delete(k) { m.delete(k); },
    async list({ prefix = '' } = {}) { return { objects: [...m].filter(([k]) => k.startsWith(prefix)).map(([key, r]) => ({ key, size: r.bytes.length })), truncated: false }; },
  };
}
export function makeWorker(extra = {}) {
  const sent = [];
  const env = { APP_URL: APP + '/forma/', TOKEN_SECRET: 'test-secret-test-secret-test-secret-1234', MAIL_FROM: 'Kindstart <hi@example.test>',
    FORMA_KV: makeKV(), EMAIL: { async send(m) { sent.push(m); } }, ...extra };
  // h.setDay('2026-12-04') makes the SERVER believe it is that day (noon UTC) while a call runs; h.setDay(null) goes back to real time.
  let fakeAt = null;
  const RealDate = Date;
  let inflight = 0;   // several calls can overlap; the clock is patched while any of them runs
  async function withClock(fn) {
    if (fakeAt == null) return fn();
    if (!inflight++) { const off = fakeOff; globalThis.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(RealDate.now() + off); } static now() { return RealDate.now() + off; } }; }
    try { return await fn(); } finally { if (!--inflight) globalThis.Date = RealDate; }
  }
  // The offset is fixed when the day is set, so the fake clock keeps running forward between calls (it used to restart at noon for every batch of calls, which let a token look older than its account in slow browsers).
  let fakeOff = 0;
  const setDay = (d) => { fakeAt = d ? RealDate.parse(d + 'T12:00:00Z') : null; fakeOff = fakeAt == null ? 0 : fakeAt - RealDate.now(); };
  async function call(path, body, { ip = '1.1.1.1', origin = APP, raw } = {}) {
    const req = new Request('https://worker.example.test' + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: raw ?? JSON.stringify(body || {}) });
    const res = await withClock(() => worker.fetch(req, env));
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const lastCode = (email) => { const m = [...sent].reverse().find((x) => x.to === String(email).toLowerCase()); return m ? /(\d{6}) is your/.exec(m.subject)[1] : null; };
  return { env, call, sent, lastCode, kv: env.FORMA_KV, setDay };
}
// Sign in helper: returns { session, ...verify body }
export async function signIn(h, email, ip) {
  const s = await h.call('/auth/start', { email }, { ip });
  if (s.status !== 200) throw new Error('start failed ' + s.status);
  const v = await h.call('/auth/verify', { email, code: h.lastCode(email) }, { ip });
  if (v.status !== 200) throw new Error('verify failed ' + v.status);
  return v.body;
}
// Ask for the confirmation code that guards deleting an account, and return it.
export async function rcode(h, session, email) {
  const r = await h.call('/account/reauth', { session });
  if (r.status !== 200) throw new Error('reauth failed ' + r.status);
  return h.lastCode(email);
}
