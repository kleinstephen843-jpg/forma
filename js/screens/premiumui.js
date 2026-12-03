// FORMA Premium screens: the paywall, code redemption and subscription details.
import { html, useState, useEffect } from '../lib.js';
import { useStore } from '../store.js';
import { Icon, Seg, Notice, Sheet, toast, confetti } from '../ui.js';
import { PRICES, TRIAL_DAYS, PURCHASES_OPEN, PAYWALL_VARIANT, PAYWALL_VARIANTS } from '../config.js';
import {
  premiumConfigured, premium, isPremium, startCheckout, redeemCode, checkPendingClaim, openPortal, refreshStatus, forgetPremium,
} from '../premium.js';
import { fmtDate, ymd } from '../calc.js';

const usd = (n) => '$' + n.toFixed(2);
const fmtDay = (ms) => (ms ? fmtDate(ymd(new Date(ms))) : '');

/** Plain answers about the trial, cancelling and data. Reachable from the paywall. */
export function BillingFAQ() {
  const [open, setOpen] = useState(false);
  const qa = [
    ['How does the free trial work?', `You get ${TRIAL_DAYS} days of Premium free. We’ll email you before your trial ends, so there are no surprises.`],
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

  if (!premiumConfigured()) {
    return html`<div class="drop mt12">
      <div style="font-size:2.75rem">✨</div>
      <h3 class="mt8">AI meal scanning is coming soon</h3>
      <p class="small" style="margin:6px 0 18px">FORMA Premium isn’t available yet. You can still log food by searching or typing it in.</p>
      ${onManual && html`<button class="btn block" onClick=${onManual}><${Icon} name="search" size=${20} /> Search or type food instead</button>`}
    </div>`;
  }

  async function buy() {
    setBusy(true); setErr(null);
    try { await startCheckout(plan); } catch (e) { setErr(e.message); setBusy(false); }
  }
  async function check() {
    setBusy(true);
    const ok = await checkPendingClaim();
    setBusy(false);
    if (ok) { confetti(); toast('FORMA Premium unlocked'); } else toast('Checkout isn’t finished yet. Finish it, then tap here again.', 'error');
  }

  return html`<div class="card mt12" style="background:var(--peach-soft);box-shadow:none">
    <div class="row"><span style="font-size:1.875rem">✨</span><div><div class="eyebrow" style="color:var(--peach-text)">FORMA Premium</div>
      <h2 style="margin-top:2px">${V.title}</h2></div></div>
    ${!compact && html`<div class="mt12">
      ${V.features.map((f) => html`
        <div class="row" style="gap:10px;margin-bottom:8px;min-height:28px"><span style="color:var(--sage)"><${Icon} name=${f.icon} size=${20} stroke=${2.2} /></span><span class="small" style="color:var(--ink-2)">${f.text}</span></div>`)}
    </div>`}
    ${pending && html`<div class="mt12"><${Notice} kind="info">Finished paying? Tap below to unlock.</${Notice}>
      <button class="btn block mt8" disabled=${busy} onClick=${check}>${busy ? 'Checking…' : 'I’ve finished checkout'}</button></div>`}
    <div class="grid2 mt16">
      <button class=${'option' + (plan === 'year' ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0;padding:12px" onClick=${() => setPlan('year')}>
        <span class="tag">Best value</span><b class="mt8">${usd(PRICES.yearIntro)} first year</b><span class="tiny">about ${usd(PRICES.yearIntro / 12)}/month, then ${usd(PRICES.year)}/year</span></button>
      <button class=${'option' + (plan === 'month' ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0;padding:12px" onClick=${() => setPlan('month')}>
        <span class="tag gray">Flexible</span><b class="mt8">${usd(PRICES.month)} / month</b><span class="tiny">Billed monthly</span></button>
    </div>
    ${PURCHASES_OPEN
      ? html`<button class="btn peach block mt16" disabled=${busy} onClick=${buy}>${busy && !pending ? html`<div class="spinner"></div>` : `Start ${TRIAL_DAYS}-day free trial`}</button>
        <p class="tiny center mt8" style="margin-bottom:0">Free for ${TRIAL_DAYS} days, then ${plan === 'year' ? `${usd(PRICES.yearIntro)} for your first year, renewing at ${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`}. We’ll email you before your trial ends · Cancel anytime in two taps (Profile → Manage subscription). Secure checkout by Stripe.</p>`
      : html`<button class="btn peach block mt16" disabled>Coming soon</button>
        <p class="tiny center mt8" style="margin-bottom:0">Subscriptions open soon, with a ${TRIAL_DAYS}-day free trial. Have a code? You can unlock Premium now.</p>`}
    <${BillingFAQ} />
    <p class="tiny center mt8" style="margin-bottom:0"><a href="privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="terms.html" target="_blank" rel="noopener">Terms</a></p>
    ${err && html`<div class="mt12"><${Notice} kind="err">${err}</${Notice}></div>`}
    <${CodeEntry} />
    ${onManual && html`<button class="btn ghost block mt8" onClick=${onManual}>Search or type food instead</button>`}
  </div>`;
}

/** "Have a code?" — private free codes, or an access key copied from another device. */
export function CodeEntry() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  async function go() {
    setBusy(true); setErr(null);
    try { await redeemCode(code); confetti(); toast('FORMA Premium unlocked'); setOpen(false); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  }
  if (!open) return html`<button class=${PURCHASES_OPEN ? 'link mt12' : 'btn secondary block mt12'} style=${PURCHASES_OPEN ? 'display:block;margin-left:auto;margin-right:auto' : ''} onClick=${() => setOpen(true)}>Have a code?</button>`;
  return html`<div class="mt12">
    <label class="field" style="margin-bottom:8px"><span>Code or access key</span>
      <input class="input" autocapitalize="characters" autocomplete="off" spellcheck="false" value=${code} onInput=${(e) => setCode(e.target.value)} placeholder="Enter your code" /></label>
    ${err && html`<${Notice} kind="err">${err}</${Notice}>`}
    <button class="btn secondary block mt8" disabled=${busy || code.trim().length < 6} onClick=${go}>${busy ? 'Checking…' : 'Unlock'}</button>
  </div>`;
}

/** Subscription details for Profile. */
export function PremiumPanel() {
  const s = useStore();
  const p = premium(s);
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);
  useEffect(() => { refreshStatus({ force: true }); }, []);

  if (!isPremium(s)) {
    return html`<div>
      ${p && !p.active && html`<${Notice} kind="warn">Your Premium is ${p.status === 'canceled' ? 'canceled' : p.status === 'past_due' || p.status === 'unpaid' ? 'paused — the last payment didn’t go through' : 'not active'}.
        ${p.status !== 'revoked' && html`<button class="link" onClick=${async () => { setBusy(true); try { await openPortal(); } catch (e) { toast(e.message, 'error'); setBusy(false); } }}>Manage billing</button>`}</${Notice}>`}
      <${Paywall} />
    </div>`;
  }
  const label = p.status === 'free' ? 'Free access' : p.status === 'trialing' ? 'Free trial' : p.plan === 'year' ? 'Yearly plan' : 'Monthly plan';
  return html`<div class="card">
    <div class="row between"><div><div class="eyebrow" style="color:var(--peach-text)">FORMA Premium</div><h3 class="mt8">${label} ✓</h3></div><span style="font-size:1.875rem">✨</span></div>
    <div class="small mt8">
      ${p.status === 'free' && 'You have full Premium access with a private code.'}
      ${p.status === 'trialing' && html`Trial ends ${fmtDay(p.trialEnd)}. ${p.cancelAtPeriodEnd ? 'It won’t renew.' : `Then ${p.plan === 'year' ? `${usd(PRICES.yearIntro)} for the first year, then ${usd(PRICES.year)}/year` : `${usd(PRICES.month)}/month`}.`}`}
      ${p.status === 'active' && (p.cancelAtPeriodEnd ? `Canceled. Access until ${fmtDay(p.renews)}.` : `Renews ${fmtDay(p.renews)}.`)}
    </div>
    ${p.status !== 'free' && html`<button class="btn secondary block mt12" disabled=${busy} onClick=${async () => { setBusy(true); try { await openPortal(); } catch (e) { toast(e.message, 'error'); setBusy(false); } }}>
      ${busy ? 'Opening…' : 'Manage subscription'}</button>
      <p class="tiny center" style="margin:6px 0 0">Change plan, update your card or cancel</p>`}
    <div class="divider"></div>
    <button class="link" onClick=${() => setShowKey(!showKey)}>${showKey ? 'Hide' : 'Use Premium on another device'}</button>
    ${showKey && html`<div class="mt8">
      <p class="small" style="margin-top:0">Copy this access key and enter it under “Have a code?” on your other device. Keep it private.</p>
      <textarea class="input" readonly style="font-size:1rem;min-height:80px" onFocus=${(e) => e.target.select()}>${p.token}</textarea>
      <button class="btn secondary sm mt8" onClick=${() => navigator.clipboard?.writeText(p.token).then(() => toast('Copied'), () => {})}>Copy key</button>
      <button class="link mt12" style="display:block;color:var(--danger-text)" onClick=${() => { forgetPremium(); toast('Premium removed from this device'); }}>Remove Premium from this device</button>
    </div>`}
  </div>`;
}
