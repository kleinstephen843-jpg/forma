// E2.6: Friends card in Profile (Lock In and Lift, signed in). Your code, add a friend's code, a short list, one Cheer a day.
import { html, useState, useEffect } from '../lib.js';
import { toast } from '../ui.js';
import { signedIn, friendsApi } from '../account.js';
import { friendsOn, myCard, cleanFriendCode, AGE_NOTE, under18 } from '../friends.js';
import { LEVELS } from '../points.js';

export function FriendsPanel({ s }) {
  const [info, setInfo] = useState(null), [list, setList] = useState(null), [code, setCode] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const on = friendsOn(s) && signedIn();
  async function load() {
    try {
      const me = await friendsApi('me', { card: myCard(s) }); setInfo(me);
      const l = await friendsApi('list'); setList(l);
    } catch (e) { setErr(e.message || 'Friends are not available right now.'); }
  }
  useEffect(() => { if (on) load(); }, [on]);
  if (!on) return null;
  const run = async (fn, okMsg) => { setBusy(true); setErr(''); try { await fn(); if (okMsg) toast(okMsg); await load(); } catch (e) { setErr(e.message || 'That did not work. Try again.'); } setBusy(false); };
  const add = () => { const c = cleanFriendCode(code); if (!c) { setErr('A friend code is 6 letters or numbers.'); return; } run(async () => { const r = await friendsApi('add', { code: c }); setCode(''); toast('Added ' + r.friend.name); }); };
  const copy = async () => { try { await navigator.clipboard.writeText(info.code); toast('Code copied'); } catch { toast('Your code is ' + info.code); } };
  const friends = (list && list.friends) || [];
  return html`<div class="section-title" id="friends"><h2>Friends</h2></div><div class="card" id="friends-card">
    <p class="small" style="margin:0 0 8px">Share your code with someone you know. A friend sees only your first name, streak, level and workouts this week. Never food, weight or photos.</p>
    ${info && html`<div class="row between" style="align-items:center"><div><div class="tiny">Your code</div><b id="my-friend-code" style="font-size:22px;letter-spacing:3px">${info.code}</b></div>
      <button class="btn secondary" onClick=${copy}>Copy</button></div>`}
    ${under18(s) && html`<p class="tiny" id="friends-u18" style="margin:8px 0 0">${AGE_NOTE}</p>`}
    <div class="row mt12" style="gap:8px"><input id="friend-code-in" class="input" style="flex:1;text-transform:uppercase" placeholder="Friend's code" aria-label="Friend's code" maxlength="8" value=${code} onInput=${(e) => setCode(e.target.value)} />
      <button class="btn" id="friend-add" disabled=${busy} onClick=${add}>Add</button></div>
    ${err && html`<p class="small u-danger" id="friends-err" role="alert" style="margin:8px 0 0">${err}</p>`}
    ${list && list.cheersToday > 0 && html`<p class="small" id="cheers-today" style="margin:12px 0 0">${list.cheersToday === 1 ? '1 friend cheered you today.' : list.cheersToday + ' friends cheered you today.'}</p>`}
    <div id="friend-list" class="mt12">${friends.map((f) => html`<div class="list-item" key=${f.code} style="align-items:center;gap:8px">
      <div class="grow" style="min-width:0"><b>${f.name}</b><div class="tiny">${f.streak}-day streak${f.level != null && LEVELS[f.level] ? ' · ' + LEVELS[f.level].name : ''} · ${f.week} ${f.week === 1 ? 'workout' : 'workouts'} this week</div></div>
      <button class="btn secondary friend-cheer" disabled=${busy || f.cheered} onClick=${() => run(() => friendsApi('cheer', { code: f.code }), 'Cheer sent')}>${f.cheered ? 'Cheered' : 'Cheer'}</button>
      <button class="link friend-remove" aria-label=${'Remove ' + f.name} disabled=${busy} onClick=${() => run(() => friendsApi('remove', { code: f.code }), 'Removed')}>Remove</button></div>`)}
      ${list && !friends.length && html`<p class="tiny" style="margin:0">No friends yet. Add a code to start.</p>`}</div>
  </div>`;
}
