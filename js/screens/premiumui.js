// Kindstart Premium screens: the paywall, code redemption and subscription details.
import { html, useState, useEffect } from '../lib.js';
import { useStore } from '../store.js';
import { Icon, Seg, Notice, Sheet, toast, confetti } from '../ui.js';
import { iapOn, buyInApp, restoreInApp, isNativeApp, offerCodeOn, redeemOfferCode } from '../iap.js';
import { PRICES, TRIAL_DAYS, PURCHASES_OPEN, PAYWALL_VARIANT, PAYWALL_VARIANTS, PREMIUM_INCLUDED } from '../config.js';
import {
  premiumConfigured, premium, isPremium, startCheckout, redeemCode, checkPendingClaim, openPortal, refreshStatus, forgetPremium, freeScansNow, refreshFreeScans, onFreeScans, createFriendCode, checkTrialCode, setTrialCode,
} from '../premium.js';
import { fmtDate, ymd } from '../calc.js';
import { SignInSheet, useAccount, useAccountsEnabled } from './accountui.js';
import { usageThisMonth, trialNote } from '../premiumuse.js';
import { store } from '../store.js';
import { track } from '../events.js';
import { say } from '../voice.js';

const INCLUDED = PREMIUM_INCLUDED.map((f) => [f.title, f.text]);
const usd = (n) => '$' + n.toFixed(2);
const fmtDay = (ms) => (ms ? fmtDate(ymd(new Date(ms))) : '');

/** Plain answers about the trial, cancelling and data. Reachable from the paywall. */
export function BillingFAQ() {
  const [open, setOpen] = useState(false);
  const qa = [
    ['How does the free trial work?', `With a trial code (for example from a friend or a creator you follow) you get ${TRIAL_DAYS} days of Premium free. We remind you before you are charged, and you can cancel in two taps. Without a code there is no free trial: you pay when you subscribe, and you can still cancel any time.`],
    ['How do I cancel?', 'Cancel anytime in two taps: Profile → Manage subscription. You keep Premium until the end of the period you paid for.'],
    ['What happens to my data?', 'Your workouts, food diary and photos stay on your phone. Cancelling never deletes them, and everything that is free today stays free.'],
  ];
  return html`<button class="link mt8" style="display:block;margin-left:auto;margin-right:auto;min-height:48px" onClick=${() => setOpen(true)}>Billing questions</button>
    ${open && html`<${Sheet} title="Billing questions" onClose=${() => setOpen(false)}>
      ${qa.map(([q, a]) => html`<div style="margin-bottom:16px"><b>${q}</b><p class="small" style="margin:4px 0 0">${a}</p></div>`)}
      <p class="tiny">More in our <a href="terms.html" target="_blank" rel="noopener">Terms</a>.</p>
    </${Sheet}>`}`;
}

/** Sales card shown where a Premium feature is needed. */
export function Paywall({ onManual, compact = false }) {
  const s = useStore();
  const V = PAYWALL_VARIANTS[PAYWALL_VARIANT];
  const [plan, setPlan] = useState(V.defaultPlan);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const pending = s.settings.pendingClaim;
  const acct = useAccount();
  const accountsOn = useAccountsEnabled();
  const [signIn, setSignIn] = useState(false);
  const trialCode = s.settings.trialCode || null;   // a code the server said is good
  const [fs, setFs] = useState(freeScansNow());   // only when the worker says free scans are on
  useEffect(() => { const off = onFreeScans(() => setFs(freeScansNow())); refreshFreeScans(); track('paywall_seen'); return off; }, []);

  if (!premiumConfigured()) {
    return html`<div class="drop mt12">
      <div style="font-size:2.75rem">✨</div>
      <h3 class="mt8">AI meal scanning is coming soon</h3>
      <p class="small" style="margin:6px 0 18px">Kindstart Premium isn’t available yet. You can still log food by searching or typing it in.</p>
      ${onManual && html`<button class="btn block" onClick=${onManual}><${Icon} name="search" size=${20} /> Search or type food instead</button>`}
    </div>`;
  }

  const iap = iapOn(), inApp = isNativeApp();   // inside the iPhone app only the App Store may be used to pay
  async function buy() {
    setBusy(true); setErr(null);
    if (iap) {
      try { const r = await buyInApp(plan); if (r.active) { confetti(); toast('Kindstart Premium unlocked'); } } catch (e) { setErr(e.message); }
      setBusy(false); return;
    }
    try { await startCheckout(plan); } catch (e) { setErr(e.message); setBusy(false); }
  }
  async function check() {
    setBusy(true);
    const ok = await checkPendingClaim();
    setBusy(false);
    if (ok) { confetti(); toast('Kindstart Premium unlocked'); } else toast('Checkout isn’t finished yet. Finish it, then tap here again.', 'error');
  }

  return html`<div class="card mt12" style="background:var(--peach-soft);box-shadow:none">
    <div class="row"><span class="u-fs1875">✨</span><div><div class="eyebrow" style="color:var(--peach-text)">Kindstart Premium</div>
      <h2 style="margin-top:2px">${V.title === 'What Premium adds' ? say('paywallTitle', s.profile.track) : V.title}</h2></div></div>
    ${onManual && html`<button class="btn secondary block mt12" id="paywall-manual" onClick=${onManual}><${Icon} name="search" size=${20} /> Search or type food instead</button>`}
    ${!compact && html`<div class="mt12">
      ${V.features.map((f) => html`
        <div class="row" style="gap:10px;margin-bottom:8px;min-height:28px"><span style="color:var(--sage)"><${Icon} name=${f.icon} size=${20} stroke=${2.2} /></span><span class="u-ink2 small">${f.text}</span></div>`)}
    </div>`}
    ${!compact && html`<p class="small u-ink2" id="paywall-stays-free" style="margin:4px 0 0">Everything that is free today stays free.</p>`}
    ${fs && fs.left > 0 && html`<p class="small u-ink2 mt12" style="margin:12px 0 0"><b>Try ${fs.total} scans free.</b> Tap “Scan a photo of your meal” under Add food. No card needed.</p>`}
    ${pending && html`<div class="mt12"><${Notice} kind="info">Finished paying? Tap below to unlock.</${Notice}>
      <button class="btn block mt8" disabled=${busy} onClick=${check}>${busy ? 'Checking…' : 'I’ve finished checkout'}</button></div>`}
    <div class="grid2 mt16" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,9.5rem),1fr))">
      <button class=${'option' + (plan === 'year' ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0;padding:12px" onClick=${() => setPlan('year')}>
        <span class="tag">Best value</span><b class="mt8"><span style="white-space:nowrap">${usd(PRICES.year)}</span> / year</b><span class="tiny">about ${usd(PRICES.year / 12)} a month, billed yearly</span></button>
      <button class=${'option' + (plan === 'month' ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0;padding:12px" onClick=${() => setPlan('month')}>
        <span class="tag gray">Flexible</span><b class="mt8"><span style="white-space:nowrap">${usd(PRICES.month)}</span> / month</b><span class="tiny">Billed monthly</span></button>
    </div>
    ${(inApp ? iap : PURCHASES_OPEN)
      ? html`<button class="btn peach block mt16" disabled=${busy} onClick=${buy}>${busy && !pending ? html`<div class="spinner"></div>` : (!iap && trialCode ? `Start my ${TRIAL_DAYS} days free` : 'Subscribe')}</button>
        <p class="u-mb0 tiny center mt8" id="paywall-terms">${iap
          ? `You are charged ${plan === 'year' ? `${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`} through your Apple account today. Cancel anytime in your iPhone Settings, under your name, Subscriptions.`
          : trialCode
            ? `${TRIAL_DAYS} days free, then ${plan === 'year' ? `${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`}. We remind you before you are charged. Cancel in two taps (Profile → Manage subscription). Secure checkout by Stripe.`
            : `You are charged ${plan === 'year' ? `${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`} today when you subscribe. Cancel anytime in two taps (Profile → Manage subscription). Secure checkout by Stripe.`}</p>
        ${!iap && trialCode && html`<p class="u-mb0 tiny center mt8" id="trial-code-on">Trial code <b>${trialCode}</b> is on. <button class="link" style="min-height:48px" onClick=${() => setTrialCode(null)}>Remove it</button></p>`}
        ${iap && offerCodeOn() && html`<button class="btn secondary block mt12 u-mh48" id="offer-code" disabled=${busy} onClick=${async () => { setErr(null); try { await redeemOfferCode(); } catch (e) { setErr(e.message); } }}>Have an offer code? Redeem it</button>
          <p class="u-mb0 tiny center mt8">A code from a friend or creator gives ${TRIAL_DAYS} days free, then the plan price.</p>`}
        ${iap && html`<button class="btn secondary block mt12 u-mh48" disabled=${busy} onClick=${async () => { setBusy(true); setErr(null); try { const r = await restoreInApp(); if (r.restored) { confetti(); toast('Kindstart Premium is back'); } else if (!r.cancelled) toast('No active subscription was found for this Apple account.', 'error'); } catch (e) { setErr(e.message); } setBusy(false); }}>Restore purchases</button>`}`
      : html`<button class="btn peach block mt16 soon" disabled>Coming soon</button>
        <p class="u-mb0 tiny center mt8">Subscriptions open soon. Have a code? You can unlock Premium now.</p>`}
    <${BillingFAQ} />
    <p class="u-mb0 tiny center mt8"><a href="privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="terms.html" target="_blank" rel="noopener">Terms</a></p>
    ${err && html`<div class="mt12"><${Notice} kind="err">${err}</${Notice}></div>`}
    ${accountsOn && !acct && html`<button class="btn secondary block mt12 u-mh48" onClick=${() => setSignIn(true)}>Restore my Premium</button>
      <p class="u-mb0 tiny center mt8">Already subscribed? Sign in with your email and Premium comes back, even on a new phone.</p>`}
    <${CodeEntry} />
    ${signIn && html`<${SignInSheet} onClose=${() => setSignIn(false)} />`}
  </div>`;
}

/** "Have a code?": one box for a trial code (8 days free), a private free code, or an access key copied from another device. */
export function CodeEntry() {
  const st = useStore();
  const draft = st.settings.trialCodeDraft || '';   // filled in by a link like ?code=LAUNCH
  const [open, setOpen] = useState(!!draft);
  const [code, setCode] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(null);
  async function go() {
    setBusy(true); setErr(null); setOk(null);
    const c = code.trim();
    try {
      // Trial codes are short words. Ask the server first; an old server (or "not a trial code") falls through to the other kinds.
      if (/^[A-Za-z0-9]{3,20}$/.test(c)) {
        const r = await checkTrialCode(c);
        if (r?.valid) {
          setTrialCode(r.code); store.update((d) => { delete d.settings.trialCodeDraft; });
          setOk(`Trial code accepted: ${r.days} days free when you subscribe.`); setBusy(false); return;
        }
      }
      if (c.length < 6) throw new Error('That code isn’t valid.');
      await redeemCode(c); store.update((d) => { delete d.settings.trialCodeDraft; }); confetti(); toast('Kindstart Premium unlocked'); setOpen(false);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  if (!open) return html`<button class=${PURCHASES_OPEN ? 'link mt12' : 'btn secondary block mt12'} style=${PURCHASES_OPEN ? 'display:block;margin-left:auto;margin-right:auto;min-height:48px' : ''} onClick=${() => setOpen(true)}>Have a code?</button>`;
  return html`<div class="mt12" id="code-box">
    <label class="u-mb8 field"><span>Trial code, free code or access key</span>
      <input class="input" id="code-input" autocapitalize="characters" autocomplete="off" spellcheck="false" value=${code} onInput=${(e) => setCode(e.target.value)} placeholder="Enter your code" /></label>
    ${ok && html`<${Notice} kind="ok">${ok}</${Notice}>`}
    ${err && html`<${Notice} kind="err">${err}</${Notice}>`}
    <button class="btn secondary block mt8" id="code-go" disabled=${busy || code.trim().length < 3} onClick=${go}>${busy ? 'Checking…' : 'Use this code'}</button>
  </div>`;
}

/** "Share Kindstart with a friend": a one-time code from the server. Only for paying members, only once purchases are open, and only when the server has it on. */
export function FriendCode({ open = PURCHASES_OPEN }) {
  const [code, setCode] = useState(null);
  const [state, setState] = useState('idle');   // idle | busy | off | err
  if (!open) return null;
  async function make() {
    setState('busy');
    try { const c = await createFriendCode(); if (c) { setCode(c); setState('idle'); } else setState('off'); }
    catch (e) { setState(e.status === 429 ? 'limit' : 'err'); }
  }
  const msg = `Here is a one-time code for Kindstart, the gentle fitness and food app: ${code}`;
  return html`<div id="friend-code"><div class="divider"></div>
    <h3 style="margin:0 0 8px">Share Kindstart with a friend</h3>
    ${!code && html`<p class="small u-mt0">Make a one-time code to send to a friend. You can share up to 3.</p>
      <button class="btn secondary block u-mh48" disabled=${state === 'busy'} onClick=${make}>${state === 'busy' ? 'Making your code…' : 'Make a friend code'}</button>`}
    ${code && html`<p class="small u-mt0">Your code is <b>${code}</b>. It works once.</p>
      <button class="btn secondary block u-mh48" onClick=${() => (navigator.share ? navigator.share({ text: msg }).catch(() => {}) : navigator.clipboard?.writeText(msg).then(() => toast('Copied'), () => {}))}>Send it to a friend</button>`}
    ${state === 'off' && html`<p class="small">Friend codes aren’t open just yet. Please check back soon.</p>`}
    ${state === 'limit' && html`<p class="small">You’ve already shared 3 codes. Thank you!</p>`}
    ${state === 'err' && html`<p class="small">That didn’t work this time. Please try again.</p>`}
  </div>`;
}

/** Subscription details for Profile. */
export function PremiumPanel() {
  const s = useStore();
  const p = premium(s);
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const use = usageThisMonth(s);
  useEffect(() => { refreshStatus({ force: true }); }, []);

  if (!isPremium(s)) {
    return html`<div>
      ${p && !p.active && html`<${Notice} kind="warn">${p.status === 'revoked' ? html`<span id="free-ended">Your free access has ended.</span>` : html`Your Premium is ${p.status === 'canceled' ? 'canceled' : p.status === 'past_due' || p.status === 'unpaid' ? 'paused — the last payment didn’t go through' : 'not active'}.`} <span id="lapsed-keeps">Your food, workouts, weight and plan are all still here, and every free feature stays free.</span>
        ${p.status !== 'revoked' && html`<button class="link" onClick=${async () => { setBusy(true); try { await openPortal(); } catch (e) { toast(e.message, 'error'); setBusy(false); } }}>Manage billing</button>`}</${Notice}>`}
      <${Paywall} />
    </div>`;
  }
  const label = p.status === 'free' ? 'Free access' : p.status === 'trialing' ? 'Free trial' : p.plan === 'year' ? 'Yearly plan' : 'Monthly plan';
  return html`<div class="card">
    <div class="row between"><div><div class="eyebrow" style="color:var(--peach-text)">Your Premium</div><h3 class="mt8">${label} ✓</h3></div><span class="u-fs1875">✨</span></div>
    <div class="small mt8">
      ${p.status === 'free' && 'You have full Premium access with a private code.'}
      ${p.status === 'trialing' && html`Trial ends ${fmtDay(p.trialEnd)}. ${p.cancelAtPeriodEnd ? 'It won’t renew.' : `Then ${p.plan === 'year' ? `${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`}.`}`}
      ${p.status === 'active' && (p.cancelAtPeriodEnd ? `Canceled. Access until ${fmtDay(p.renews)}.` : `Renews ${fmtDay(p.renews)}.`)}
    </div>
    ${p.status !== 'free' && html`<button class="btn secondary block mt12" disabled=${busy} onClick=${async () => { setBusy(true); try { await openPortal(); } catch (e) { toast(e.message, 'error'); setBusy(false); } }}>
      ${busy ? 'Opening…' : 'Manage subscription'}</button>
      <p class="tiny center" style="margin:6px 0 0">Change plan, update your card or cancel</p>`}
    <div class="divider"></div>
    <div id="premium-use"><h3 style="margin:0 0 8px">This month</h3>
      ${use.length ? use.map((u) => html`<div class="row between" style="padding:4px 0"><span>${u.label}</span><b>${u.n}</b></div>`)
        : html`<p class="small" style="margin:0">Nothing yet this month. Try <b>Ask Kindstart</b> or scan a meal when you are ready.</p>`}
      <p class="tiny" style="margin:8px 0 0">Counted on this phone only.</p></div>
    <div class="divider"></div>
    <div id="premium-included"><h3 style="margin:0 0 8px">What is included</h3>
      ${INCLUDED.map(([a, b]) => html`<div class="row" style="gap:10px;align-items:flex-start;padding:4px 0"><span aria-hidden="true">✨</span><span><b>${a}</b><div class="small">${b}</div></span></div>`)}
      <p class="tiny" style="margin:8px 0 0">Everything that was free stays free.</p></div>
    ${p.status !== 'free' && html`<${FriendCode} />`}
    <div class="divider"></div>
    <button class="link" onClick=${() => setShowKey(!showKey)}>${showKey ? 'Hide' : 'Use Premium on another device'}</button>
    ${showKey && html`<div class="mt8">
      <p class="u-mt0 small">Copy this access key and enter it under “Have a code?” on your other device. Keep it private.</p>
      <textarea class="input" readonly style="font-size:1rem;min-height:80px" onFocus=${(e) => e.target.select()}>${p.token}</textarea>
      <button class="btn secondary sm mt8" onClick=${() => navigator.clipboard?.writeText(p.token).then(() => toast('Copied'), () => {})}>Copy key</button>
      <button class="link mt12" style="display:block;color:var(--danger-text)" onClick=${() => { forgetPremium(); toast('Premium removed from this device'); }}>Remove Premium from this device</button>
    </div>`}
  </div>`;
}

/** Shown once after a new unlock: two calm screens about what she now has. Never for someone who already had Premium. */
export function PremiumTour() {
  const s = useStore();
  const [step, setStep] = useState(0);
  if (!s.settings.premiumTourPending || s.settings.premiumTourSeen || !isPremium(s)) return null;
  const close = () => store.update((d) => { d.settings.premiumTourSeen = true; delete d.settings.premiumTourPending; });
  const pages = [
    { title: 'Welcome to Premium', body: html`<p style="margin-top:0">Thank you. Here is what you now have, and none of it is a chore.</p>${INCLUDED.slice(0, 2).map(([a, b]) => html`<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0"><span aria-hidden="true">✨</span><span><b>${a}</b><div class="small">${b}</div></span></div>`)}` },
    { title: 'And every week', body: html`${INCLUDED.slice(2).map(([a, b]) => html`<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0"><span aria-hidden="true">✨</span><span><b>${a}</b><div class="small">${b}</div></span></div>`)}<p class="small">You can see what you used any time in Profile, under Premium. Everything that was free is still free.</p>` },
  ];
  const pg = pages[step];
  return html`<${Sheet} title=${pg.title} onClose=${close}>
    <div id="premium-tour">${pg.body}
      <div class="row mt16" style="gap:8px;justify-content:space-between"><span class="tiny">${step + 1} of ${pages.length}</span>
        ${step < pages.length - 1 ? html`<button class="btn" id="tour-next" style="min-height:48px" onClick=${() => setStep(step + 1)}>Next</button>` : html`<button class="btn" id="tour-done" style="min-height:48px" onClick=${close}>Got it</button>`}</div></div>
  </${Sheet}>`;
}

/** In the last 3 days of a free trial: the exact date and amount, plainly, with the way to cancel. */
export function TrialNote() {
  const s = useStore();
  const n = trialNote(premium(s), PRICES);
  if (!n || s.settings.trialNoteSeen === n.key) return null;
  return html`<div class="card peach mt12 u-p16" id="trial-note" role="group" aria-label="Your free trial">
    <b>Your free trial ends on ${fmtDay(n.endMs)}</b>
    <p class="mt8" style="margin:8px 0 0">After that it is ${n.amount}. If you would rather not continue, you can cancel in two taps: Profile, then Manage subscription.</p>
    <button class="btn secondary sm mt12" id="trial-ok" style="min-height:48px" onClick=${() => store.update((d) => { d.settings.trialNoteSeen = n.key; })}>Got it</button></div>`;
}

/** After "your plan" in sign-up (P4): one calm Premium card. Shows only when purchases are open and she is not already a member.
 *  "Continue free" is exactly as big as the Premium button; nothing is pre-ticked, hidden or counted down. */
export function PlanOffer({ onFree, onPremium }) {
  const st = useStore();
  if (!PURCHASES_OPEN || isPremium()) return null;
  const trialCode = st.settings.trialCode || null;
  const lines = [INCLUDED[0], INCLUDED[1], INCLUDED[2]];
  return html`<div class="card mt12" id="plan-offer"><h3>Kindstart Premium, if you want it</h3>
    <p class="small u-mt4">Everything you just saw stays free. Premium adds:</p>
    <ul class="small" style="margin:6px 0 0;padding-left:20px">${lines.map(([t]) => html`<li>${t}</li>`)}</ul>
    <p class="mt8"><b>${usd(PRICES.month)}</b> a month, or <b>${usd(PRICES.year)}</b> a year. Cancel any time.</p>
    ${trialCode && html`<p class="small" id="offer-trial">Trial code <b>${trialCode}</b> is on: ${TRIAL_DAYS} days free, then the plan price.</p>`}
    <${CodeEntry} />
    <div class="grid2 mt12" style="gap:10px">
      <button class="btn secondary block" id="offer-free" style="min-height:56px" onClick=${onFree}>Continue free</button>
      <button class="btn secondary block" id="offer-premium" style="min-height:56px" onClick=${onPremium}>See Premium</button>
    </div></div>`;
}
