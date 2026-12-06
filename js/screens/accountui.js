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

/** Plain-words messages for each thing that can go wrong while signing in. */
export function friendlyAuthError(e) {
  const c = e?.kind || e?.code;
  if (c === 'offline' || c === 'timeout') return 'You’re offline right now. Connect to the internet, then tap the button again.';
  if (c === 'code_expired') return 'That code has run out of time. Tap “Send a new code” and use the newest email.';
  if (c === 'bad_code') return /too many/i.test(e.message || '') ? 'Too many wrong tries. Tap “Send a new code” to start fresh.' : 'That code isn’t right. Check the newest email and try again.';
  if (c === 'slow_down') return 'That’s a lot of tries. Please wait a few minutes, then try again.';
  return e?.message || 'That didn’t work this time. Please try again.';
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
    catch (e) { setErr(friendlyAuthError(e)); }
    setBusy(false);
  }
  async function check() {
    setBusy(true); setErr(null);
    try {
      const r = await verifyCode(email, code);
      if (r.choice) { setChoice(true); setBusy(false); return; }
      toast(r.restored ? 'Welcome back, your information is all here.' : 'You’re signed in. Your data is backed up.', 'ok');
      onDone?.(r); onClose();
    } catch (e) { setErr(friendlyAuthError(e)); }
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
      <p class="tiny u-mt0">On an iPhone, the code often appears above your keyboard: tap it. You can also paste it.</p>
      <label class="field"><span>Code</span>
        <input class="input" inputmode="numeric" autocomplete="one-time-code" maxlength="12" placeholder="123456"
          style="font-size:1.75rem;letter-spacing:8px;text-align:center" value=${code} name="code" aria-label="6-digit code"
          onInput=${(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(v); setErr(null); }}
          onKeyDown=${(e) => e.key === 'Enter' && code.length === 6 && !busy && check()} /></label>
      ${err && html`<${Notice} kind="err">${err}</${Notice}>`}
      <button class="btn block mt8" disabled=${busy || code.length !== 6} onClick=${check}>${busy ? 'Checking…' : 'Sign in'}</button>
      <div class="row between mt12">
        <button class="link u-mh48" onClick=${() => { setStep('email'); setErr(null); }}>Wrong email? Change it</button>
        <button class="link u-mh48" disabled=${wait > 0 || busy} onClick=${send}>${wait > 0 ? `Send a new code (${wait})` : 'Send a new code'}</button>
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

/** One honest line about the backup, always true. */
export function accountStatus(a) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return a.dirty ? 'Offline: will back up when you’re online' : `Offline · last backed up ${ago(a.lastSync)}`;
  if (a.dirty) return 'Saving…';
  return `Verified ✓ · Everything is backed up (${ago(a.lastSync)})`;
}

/** Home card for people who already have data but no account yet. Shown only when accounts are on. */
export function BackupHomeCard({ onHide }) {
  const a = useAccount();
  const on = useAccountsEnabled();
  const [open, setOpen] = useState(false);
  if (!on || a?.session) return null;
  return html`<div class="u-p16 card tint mt16" id="backup-card">
    <div class="u-aifs row"><span class="u-fs175">☁️</span>
      <div class="grow"><h3>Back up your progress to your account</h3>
        <div class="u-mt4 small">Free. If you get a new phone or delete the app, everything comes back when you sign in with your email.</div></div></div>
    <div class="grid2 mt12">
      <button class="btn u-mh48" onClick=${() => setOpen(true)}>Create my account</button>
      <button class="btn ghost u-mh48" onClick=${onHide}>Not now</button>
    </div>
    ${open && html`<${SignInSheet} onClose=${() => setOpen(false)} />`}
  </div>`;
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
        <div class="tiny" id="acct-status" role="status">${accountStatus(a)}</div></div>
    </div>
    <button class="btn secondary block mt12" disabled=${busy} onClick=${sync}>${busy ? 'Syncing…' : 'Sync now'}</button>
    <p class="tiny" style="margin:8px 0 0">${a.photos ? 'Your workouts, meals, progress and photos are backed up.' : 'Your workouts, meals and progress are backed up. Photos stay on this phone for now.'}</p>
    <div class="row between mt12">
      <button class="link" onClick=${() => setSheet('signout')}>Sign out</button>
      <button class="u-danger link" onClick=${() => setSheet('delete')}>Delete account</button>
    </div>
    ${sheet === 'signout' && html`<${Confirm} title="Sign out?" danger=${false} confirmLabel="Sign out"
      message="Your data stays on this phone, but it will stop backing up and won’t reach your other phones. If you delete FORMA while signed out, anything not backed up is lost. Sign in again any time."
      onConfirm=${() => { signOut(); toast('Signed out'); }} onClose=${() => setSheet(null)} />`}
    ${sheet === 'delete' && html`<${Confirm} title="Delete your account?" confirmLabel="Delete account"
      message="This erases the backup stored in your FORMA account. The data on this phone stays. If you pay for Premium, cancel it first under Manage subscription."
      onConfirm=${async () => { try { await deleteAccount(); toast('Account deleted'); } catch (e) { toast(e.message, 'error'); } }}
      onClose=${() => setSheet(null)} />`}
  </div>`;
}
