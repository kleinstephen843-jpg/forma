// FORMA account screens: sign in with an emailed code, the Profile account card,
// and the "which copy should we keep?" choice.
import { html, useState, useEffect } from '../lib.js';
import { Icon, Sheet, Notice, toast, Confirm } from '../ui.js';
import {
  account, signedIn, onAccount, accountsEnabled, sendCode, verifyCode, resolveConflict, syncNow, signOut, deleteAccount,
} from '../account.js';

export function useAccount() {
  const [a, setA] = useState(account());
  useEffect(() => onAccount(setA), []);
  return a;
}
export function useAccountsEnabled() {
  const [on, setOn] = useState(null);
  useEffect(() => { accountsEnabled().then(setOn); }, []);
  return on;
}

function ago(ms) {
  if (!ms) return 'not yet';
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} hr ago` : new Date(ms).toLocaleDateString();
}

/** Two steps: email → 6-digit code. */
export function SignInSheet({ onClose, onDone }) {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState(account()?.email || '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [wait, setWait] = useState(0);
  const [choice, setChoice] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  async function send() {
    setBusy(true); setErr(null);
    try { await sendCode(email); setStep('code'); setCode(''); setWait(30); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  }
  async function check() {
    setBusy(true); setErr(null);
    try {
      const r = await verifyCode(email, code);
      if (r.choice) { setChoice(true); setBusy(false); return; }
      toast(r.restored ? 'Welcome back! Your data is here.' : 'You’re signed in. Your data is backed up.');
      onDone?.(r); onClose();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  if (choice) return html`<${KeepWhichSheet} onClose=${() => { onDone?.({}); onClose(); }} />`;

  return html`<${Sheet} title=${step === 'email' ? 'Sign in or create account' : 'Check your email'} onClose=${onClose}>
    ${step === 'email' ? html`
      <p class="u-mt0 sub">Your data gets backed up to your account, so you can use FORMA on a new phone and never lose your progress. No password needed.</p>
      <label class="field"><span>Email</span>
        <input class="input" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"
          placeholder="you@example.com" value=${email} onInput=${(e) => setEmail(e.target.value)}
          onKeyDown=${(e) => e.key === 'Enter' && validEmail && !busy && send()} /></label>
      ${err && html`<${Notice} kind="err">${err}</${Notice}>`}
      <button class="btn block mt8" disabled=${busy || !validEmail} onClick=${send}>${busy ? 'Sending…' : 'Email me a code'}</button>
      <p class="tiny center mt12">We’ll send a 6-digit code. New here? This creates your account.</p>`
    : html`
      <p class="u-mt0 sub">We sent a 6-digit code to <b>${email.trim()}</b>. It works for 10 minutes. Check your spam folder if you don’t see it.</p>
      <label class="field"><span>Code</span>
        <input class="input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456"
          style="font-size:1.75rem;letter-spacing:8px;text-align:center" value=${code}
          onInput=${(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          onKeyDown=${(e) => e.key === 'Enter' && code.length === 6 && !busy && check()} /></label>
      ${err && html`<${Notice} kind="err">${err}</${Notice}>`}
      <button class="btn block mt8" disabled=${busy || code.length !== 6} onClick=${check}>${busy ? 'Checking…' : 'Sign in'}</button>
      <div class="row between mt12">
        <button class="link" onClick=${() => { setStep('email'); setErr(null); }}>Change email</button>
        <button class="link" disabled=${wait > 0 || busy} onClick=${send}>${wait > 0 ? `Send a new code (${wait})` : 'Send a new code'}</button>
      </div>`}
  </${Sheet}>`;
}

/** Both this phone and the account have data: let her choose, with plain words. */
export function KeepWhichSheet({ onClose }) {
  const [busy, setBusy] = useState(false);
  async function pick(which) {
    setBusy(true);
    try { await resolveConflict(which); toast(which === 'merge' ? 'Combined. Nothing was lost.' : which === 'account' ? 'Loaded your account’s data' : 'Your account now matches this phone'); onClose(); }
    catch (e) { toast(e.message, 'error'); setBusy(false); }
  }
  return html`<${Sheet} title="Which data should we keep?" onClose=${() => !busy && onClose()}>
    <p class="u-mt0 sub">This phone and your account both have FORMA data, and they’re different. Combining keeps everything from both. Or pick just one.</p>
    <button class="option" style="width:100%;flex-direction:column;align-items:flex-start;padding:14px" disabled=${busy} onClick=${() => pick('merge')}>
      <b>✨ Combine both (best)</b><span class="tiny">Keeps the meals, workouts and weigh-ins from this phone and your account.</span></button>
    <button class="option mt8" style="width:100%;flex-direction:column;align-items:flex-start;padding:14px" disabled=${busy} onClick=${() => pick('phone')}>
      <b>📱 Keep this phone’s data</b><span class="tiny">Your account will be updated to match this phone.</span></button>
    <button class="option mt8" style="width:100%;flex-direction:column;align-items:flex-start;padding:14px" disabled=${busy} onClick=${() => pick('account')}>
      <b>☁️ Use my account’s data</b><span class="tiny">This phone will load your account’s copy. A safety copy of this phone’s data is kept.</span></button>
    ${busy && html`<div class="center mt12"><div class="spinner" style="margin:auto"></div></div>`}
  </${Sheet}>`;
}

/** Shows the choice automatically if a sync finds changes on two devices. */
export function ConflictWatcher() {
  const a = useAccount();
  const [hidden, setHidden] = useState(false);
  if (!a?.conflict || hidden) return null;
  return html`<${KeepWhichSheet} onClose=${() => setHidden(true)} />`;
}

/** Profile card. */
export function AccountPanel() {
  const a = useAccount();
  const on = useAccountsEnabled();
  const [sheet, setSheet] = useState(null);
  const [busy, setBusy] = useState(false);

  // While accounts are switched off (FORMA is private for now), show nothing at all.
  if (!signedIn() && !on) return null;
  const title = html`<div class="section-title" id="account"><h2>Account</h2></div>`;

  if (!signedIn()) {
    return html`${title}<div class="card">
      <div class="row" style="gap:12px">
        <span class="thumb" style="width:44px;height:44px;border-radius:14px"><${Icon} name="cloud" size=${22} /></span>
        <div class="grow"><b>Keep your progress safe</b><div class="tiny">Create a free account to back up your data and use FORMA on any device.</div></div>
      </div>
      <button class="btn block mt12" disabled=${on === null} onClick=${() => setSheet('signin')}><${Icon} name="mail" size=${18} /> Sign in or create account</button>
      ${sheet === 'signin' && html`<${SignInSheet} onClose=${() => setSheet(null)} />`}
    </div>`;
  }

  async function sync() {
    setBusy(true);
    try { await syncNow({ quiet: false }); toast('All synced'); } catch (e) { toast(e.message, 'error'); }
    setBusy(false);
  }
  return html`${title}<div class="card">
    <div class="row" style="gap:12px">
      <span class="thumb" style="width:44px;height:44px;border-radius:14px;color:var(--sage)"><${Icon} name="cloud" size=${22} /></span>
      <div class="grow" style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis">${a.email}</b>
        <div class="tiny">${a.dirty ? 'Saving changes…' : `Backed up ${ago(a.lastSync)}`}</div></div>
    </div>
    <button class="btn secondary block mt12" disabled=${busy} onClick=${sync}>${busy ? 'Syncing…' : 'Sync now'}</button>
    <p class="tiny" style="margin:8px 0 0">${a.photos ? 'Your workouts, meals, progress and photos are backed up.' : 'Your workouts, meals and progress are backed up. Photos stay on this phone for now.'}</p>
    <div class="row between mt12">
      <button class="link" onClick=${() => setSheet('signout')}>Sign out</button>
      <button class="u-danger link" onClick=${() => setSheet('delete')}>Delete account</button>
    </div>
    ${sheet === 'signout' && html`<${Confirm} title="Sign out?" danger=${false} confirmLabel="Sign out"
      message="Your data stays on this phone. Sign in again any time to keep backing it up."
      onConfirm=${() => { signOut(); toast('Signed out'); }} onClose=${() => setSheet(null)} />`}
    ${sheet === 'delete' && html`<${Confirm} title="Delete your account?" confirmLabel="Delete account"
      message="This erases the backup stored in your FORMA account. The data on this phone stays. If you pay for Premium, cancel it first under Manage subscription."
      onConfirm=${async () => { try { await deleteAccount(); toast('Account deleted'); } catch (e) { toast(e.message, 'error'); } }}
      onClose=${() => setSheet(null)} />`}
  </div>`;
}
