// FORMA Premium server: a Cloudflare Worker.
//
// It does three things:
//   1. Sells "FORMA Premium" through Stripe Checkout: $19.99/month or $109.99/year ($64.99 first year), with a 7-day free trial.
//   2. Gives each subscriber (or holder of a private free code) a signed access token.
//   3. Runs the AI meal scan with Claude using YOUR Anthropic key, so app users never need their own.
//
// Deployed by pasting this file into the Cloudflare dashboard editor. There's no build step.
// Claude is called over raw HTTP because no bundler is available for the Anthropic SDK here.
//
// Required settings (Cloudflare → Worker → Settings → Variables and Secrets):
//   ANTHROPIC_API_KEY  (secret)  your Anthropic API key
//   STRIPE_SECRET_KEY  (secret)  sk_test_… while testing, sk_live_… when selling for real
//   TOKEN_SECRET       (secret)  any long random string; signs access tokens
//   FREE_CODES         (secret)  comma-separated private free-access codes, e.g. "MOM-7K2Q-PLUM"
//   APP_URL            (text)    https://kleinstephen843-jpg.github.io/forma/
// Optional:
//   DAILY_SCANS_PER_USER  (text, default 20)
//   DAILY_SCANS_TOTAL     (text, default 400)   hard cap on your total AI spend per day
// Binding: a KV namespace bound as  FORMA_KV

const MODEL = 'claude-opus-5-5';
const PLANS = {
  month: { amount: 1999, interval: 'month', label: 'FORMA Premium (monthly)' },
  // Yearly is $109.99; new members pay $64.99 for their first year (a $45.00 discount).
  year: { amount: 10999, interval: 'year', label: 'FORMA Premium (yearly)', introOff: 4500 },
};
// The discount lasts 12 months from signup, which covers the free trial and the first paid year,
// so the renewal one year later is charged the regular price.
const FIRST_YEAR_COUPON = 'forma-first-year-4500';

/** Make sure the first-year coupon exists in Stripe (created once, then reused). */
async function ensureFirstYearCoupon(env) {
  const res = await fetch('https://api.stripe.com/v1/coupons/' + FIRST_YEAR_COUPON, {
    headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY },
  });
  if (res.ok) return FIRST_YEAR_COUPON;
  await stripe(env, 'POST', '/coupons', {
    id: FIRST_YEAR_COUPON, name: 'First year $64.99', amount_off: PLANS.year.introOff, currency: 'usd',
    duration: 'repeating', duration_in_months: 12,
  });
  return FIRST_YEAR_COUPON;
}
const TRIAL_DAYS = 7;
const MAX_IMAGE_BYTES = 4_000_000;

export default {
  async fetch(req, env) {
    const origin = new URL(env.APP_URL).origin;
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (req.method !== 'POST') return json({ error: 'not_found' }, 404);
    // Browsers always send Origin on these requests; reject calls from other websites.
    if (req.headers.get('Origin') !== origin) return json({ error: 'forbidden' }, 403);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad_request' }, 400); }
    const path = new URL(req.url).pathname;

    try {
      switch (path) {
        case '/checkout': return json(await checkout(env, body));
        case '/claim': return json(await claim(env, body));
        case '/redeem': return json(await redeem(env, body));
        case '/status': return json(await status(env, body));
        case '/portal': return json(await portal(env, body));
        case '/scan': return json(await scan(env, body));
        default: return json({ error: 'not_found' }, 404);
      }
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, message: e.message }, e.status);
      console.error(e);
      return json({ error: 'server', message: 'Something went wrong. Please try again.' }, 500);
    }
  },
};

class HttpError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

// ---------------------------------------------------------------- Stripe
async function stripe(env, method, path, params) {
  const url = 'https://api.stripe.com/v1' + path + (method === 'GET' && params ? '?' + form(params) : '');
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY,
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: method === 'POST' ? form(params || {}) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    console.error('Stripe error', data);
    throw new HttpError(502, 'payments', 'The payment service had a problem. Please try again.');
  }
  return data;
}
/** Flattens nested objects into Stripe's form encoding: a[b][c]=v */
function form(obj, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (typeof v === 'object') form(v, key, out);
    else out.append(key, String(v));
  }
  return out;
}

/** Start checkout. The app passes a random claimId so it can pick up the result later. */
async function checkout(env, { plan, claimId }) {
  // Purchases stay off until Stripe live mode is ready. Turn on with a text variable PURCHASES_ENABLED = true.
  if (String(env.PURCHASES_ENABLED || '').toLowerCase() !== 'true') {
    throw new HttpError(403, 'purchases_disabled', 'Subscriptions aren’t open yet. Check back soon!');
  }
  const p = PLANS[plan];
  if (!p || !/^[a-z0-9]{16,64}$/.test(claimId || '')) throw new HttpError(400, 'bad_request', 'Invalid request.');
  const app = env.APP_URL;
  // Stripe doesn't allow a preset discount and customer promo codes together, so pick one.
  const offer = p.introOff
    ? { discounts: { 0: { coupon: await ensureFirstYearCoupon(env) } } }
    : { allow_promotion_codes: 'true' };
  const session = await stripe(env, 'POST', '/checkout/sessions', {
    mode: 'subscription',
    line_items: { 0: { quantity: 1, price_data: { currency: 'usd', unit_amount: p.amount, recurring: { interval: p.interval }, product_data: { name: p.label } } } },
    subscription_data: { trial_period_days: TRIAL_DAYS, metadata: { app: 'forma' } },
    payment_method_collection: 'always',
    ...offer,
    client_reference_id: claimId,
    success_url: `${app}?premium=success#profile`,
    cancel_url: `${app}?premium=cancel#profile`,
  });
  await env.FORMA_KV.put('claim:' + claimId, session.id, { expirationTtl: 60 * 60 * 24 * 7 });
  return { url: session.url };
}

/** After checkout, trade the claimId for an access token (works even if checkout finished in another browser tab). */
async function claim(env, { claimId }) {
  const sid = claimId && (await env.FORMA_KV.get('claim:' + claimId));
  if (!sid) return { ready: false };
  const s = await stripe(env, 'GET', '/checkout/sessions/' + encodeURIComponent(sid));
  if (s.status !== 'complete' || !s.customer) return { ready: false };
  await env.FORMA_KV.delete('sub:' + s.customer);
  const token = await sign(env, { cid: s.customer });
  return { ready: true, token, ...(await entitlement(env, s.customer)) };
}

/** Private free codes (e.g. for Mom). */
async function redeem(env, { code }) {
  const clean = String(code || '').trim().toUpperCase();
  if (clean.length < 6) throw new HttpError(400, 'bad_code', 'That code isn’t valid.');
  // An access key copied from another device is also accepted here.
  if (clean.startsWith('UF1.')) {
    const t = await verify(env, String(code).trim());
    if (!t) throw new HttpError(400, 'bad_code', 'That code isn’t valid.');
    return { token: String(code).trim(), ...(await access(env, t)) };
  }
  if (!freeCodes(env).includes(clean)) throw new HttpError(400, 'bad_code', 'That code isn’t valid.');
  const token = await sign(env, { free: clean });
  return { token, active: true, status: 'free', plan: null };
}
function freeCodes(env) {
  return String(env.FREE_CODES || '').split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);
}

async function status(env, { token }) {
  const t = await verify(env, token);
  if (!t) return { active: false, status: 'none' };
  return access(env, t);
}

async function access(env, t) {
  if (t.free) return freeCodes(env).includes(t.free) ? { active: true, status: 'free', plan: null } : { active: false, status: 'revoked' };
  return entitlement(env, t.cid);
}

/** Is this Stripe customer's subscription trialing or active? Cached for 10 minutes. */
async function entitlement(env, cid) {
  const cached = await env.FORMA_KV.get('sub:' + cid, 'json');
  if (cached && cached.at > Date.now() - 10 * 60 * 1000) return cached.v;
  const list = await stripe(env, 'GET', '/subscriptions', { customer: cid, status: 'all', limit: 10 });
  const sub = list.data.find((x) => ['trialing', 'active'].includes(x.status)) || list.data[0];
  const item = sub?.items?.data?.[0];
  const periodEnd = sub?.current_period_end || item?.current_period_end || null;
  const v = sub ? {
    active: ['trialing', 'active'].includes(sub.status),
    status: sub.status,
    plan: item?.price?.recurring?.interval || null,
    trialEnd: sub.trial_end ? sub.trial_end * 1000 : null,
    renews: periodEnd ? periodEnd * 1000 : null,
    cancelAtPeriodEnd: !!sub.cancel_at_period_end,
  } : { active: false, status: 'none' };
  await env.FORMA_KV.put('sub:' + cid, JSON.stringify({ at: Date.now(), v }), { expirationTtl: 3600 });
  return v;
}

/** Stripe-hosted page to cancel, change plan or update the card. */
async function portal(env, { token }) {
  const t = await verify(env, token);
  if (!t?.cid) throw new HttpError(400, 'no_subscription', 'There’s no subscription to manage on this device.');
  await env.FORMA_KV.delete('sub:' + t.cid);
  const p = await stripe(env, 'POST', '/billing_portal/sessions', { customer: t.cid, return_url: env.APP_URL + '#profile' });
  return { url: p.url };
}

// ---------------------------------------------------------------- tokens
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function hmacKey(env) {
  if (!env.TOKEN_SECRET || env.TOKEN_SECRET.length < 24) throw new Error('TOKEN_SECRET missing or too short');
  return crypto.subtle.importKey('raw', enc.encode(env.TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(env, payload) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, iat: Date.now() })));
  const sig = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(body)));
  return `UF1.${body}.${sig}`;
}
async function verify(env, token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3 || parts[0] !== 'UF1') return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(env), unb64u(parts[2]), enc.encode(parts[1])).catch(() => false);
  if (!ok) return null;
  try { return JSON.parse(new TextDecoder().decode(unb64u(parts[1]))); } catch { return null; }
}

// ---------------------------------------------------------------- AI scan
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['is_food', 'meal_title', 'items', 'notes'],
  properties: {
    is_food: { type: 'boolean' },
    meal_title: { type: 'string' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'portion', 'grams', 'calories', 'protein_g', 'carbs_g', 'fat_g', 'confidence'],
        properties: {
          name: { type: 'string' },
          portion: { type: 'string' },
          grams: { type: 'number' },
          calories: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
      },
    },
    notes: { type: 'string' },
  },
};
const SYSTEM = `You are a careful nutrition estimator inside a personal fitness app.
Look at the meal photo and list each distinct food or drink you can see.
For each item, estimate the portion actually shown (use plate size, utensils and hands for scale),
then estimate calories, protein, carbohydrate and fat for that portion using typical USDA-style values.
Include likely cooking oil, butter, dressing or sauce as its own item when it is visible or very likely.
Be realistic rather than optimistic: do not round portions down. Use "low" confidence when food is hidden or ambiguous.
Portion guidance: a standard dinner plate is about 10-11 inches (26 cm) across; a fork is about 7 inches; a cupped adult hand holds about 1 cup.
Reference sizes: 3 oz (85 g) cooked meat or fish is about a deck of cards; 1 cup cooked rice or pasta is about a baseball (about 160-200 g); 1 tablespoon of oil, butter or dressing is about 100-120 kcal.
Give "grams" as the weight of the portion as served (cooked weight for cooked foods). Make "portion" a short plain description such as "1 cup" or "1 medium fillet (about 5 oz)".
Make the calories roughly consistent with the macros (about 4 kcal per gram of protein and carbs, 9 per gram of fat).
For mixed dishes (stir fry, casserole, sandwich, salad) list the main components separately when you can tell them apart; otherwise list the dish as one item and say so in notes.
For packaged items or restaurant meals, use the typical published nutrition for that item when you can recognise it.
Never include more than 12 items; group small garnishes together.
If the photo is blurry, too dark, or only partly shows the food, still give your best estimate with "low" confidence and say what would help in notes.
If the photo is not food, set is_food to false and return no items.
The user will review and correct these estimates, so keep names short and plain (e.g. "Grilled chicken breast").
"notes" is one or two short sentences on what was uncertain.`;

async function scan(env, { token, image, hint }) {
  const t = await verify(env, token);
  if (!t) throw new HttpError(402, 'premium_required', 'The AI scanner is part of FORMA Premium.');
  const a = await access(env, t);
  if (!a.active) throw new HttpError(402, 'premium_required', 'Your FORMA Premium isn’t active. Renew it in Profile to keep scanning.');

  if (typeof image !== 'string' || !image.startsWith('data:image/jpeg;base64,')) throw new HttpError(400, 'bad_image', 'That photo couldn’t be read.');
  const data = image.slice('data:image/jpeg;base64,'.length);
  if (data.length * 0.75 > MAX_IMAGE_BYTES) throw new HttpError(413, 'too_big', 'That photo is too large.');

  // Daily limits: per person, and a total cap so costs can't run away.
  const day = new Date().toISOString().slice(0, 10);
  const who = t.cid || 'free:' + t.free;
  const perUser = Number(env.DAILY_SCANS_PER_USER || 20), total = Number(env.DAILY_SCANS_TOTAL || 400);
  const uKey = `n:${day}:${who}`, tKey = `n:${day}:total`;
  const [u, tot] = await Promise.all([env.FORMA_KV.get(uKey), env.FORMA_KV.get(tKey)]);
  if (Number(u || 0) >= perUser) throw new HttpError(429, 'daily_limit', `You’ve used today’s ${perUser} scans. They reset tomorrow — you can still add food by search.`);
  if (Number(tot || 0) >= total) throw new HttpError(429, 'busy', 'The scanner is very busy today. Please add food by search for now.');
  await Promise.all([
    env.FORMA_KV.put(uKey, String(Number(u || 0) + 1), { expirationTtl: 172800 }),
    env.FORMA_KV.put(tKey, String(Number(tot || 0) + 1), { expirationTtl: 172800 }),
  ]);

  // The scan didn't produce a result, so give the person their scan back.
  const refund = () => Promise.all([
    env.FORMA_KV.put(uKey, String(Number(u || 0)), { expirationTtl: 172800 }),
    env.FORMA_KV.get(tKey).then((n) => env.FORMA_KV.put(tKey, String(Math.max(0, Number(n || 1) - 1)), { expirationTtl: 172800 })),
  ]).catch(() => {});

  let res;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
    signal: AbortSignal.timeout(85000),
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + String(env.ANTHROPIC_API_KEY || '').trim(),
      'anthropic-version': '2026-10-21',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      fallbacks: 'default',
      system: SYSTEM,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } },
          { type: 'text', text: hint ? `Extra detail from the user: ${String(hint).slice(0, 300)}` : 'Estimate the foods in this meal.' },
        ],
      }],
    }),
    });
  } catch (e) {
    await refund();
    console.error('Anthropic fetch failed', e);
    throw new HttpError(504, 'timeout', 'The AI took too long. Please try again in a moment.');
  }
  const out = await res.json().catch(() => null);
  if (!res.ok || !out) {
    await refund();
    console.error('Anthropic error', res.status, out);
    if (res.status === 429 || res.status === 529) throw new HttpError(503, 'busy', 'The AI is busy right now. Please try again in a minute.');
    throw new HttpError(502, 'ai', 'The AI couldn’t analyze that photo. Please try again.');
  }
  if (out.stop_reason === 'refusal') throw new HttpError(422, 'refusal', 'The AI couldn’t analyze this photo. Try another picture or add food manually.');
  const text = (out.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  let result;
  try { result = JSON.parse(text); } catch { await refund(); throw new HttpError(502, 'ai', 'The AI response was incomplete. Please try again.'); }
  // Clean up numbers so the app never receives negative or absurd values.
  const clamp = (n, max) => Math.min(max, Math.max(0, Number(n) || 0));
  result.items = (Array.isArray(result.items) ? result.items : []).slice(0, 12).map((it) => ({
    ...it, name: String(it.name || '').slice(0, 80), portion: String(it.portion || '').slice(0, 80),
    grams: clamp(it.grams, 3000), calories: clamp(it.calories, 3000),
    protein_g: clamp(it.protein_g, 300), carbs_g: clamp(it.carbs_g, 500), fat_g: clamp(it.fat_g, 300),
  }));
  return { ...result, model: out.model, scansLeftToday: Math.max(0, perUser - Number(u || 0) - 1) };
}
