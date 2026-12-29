// E4.8: posing practice timer card on Home (Prep only): big text, soft chime, screen stays on, sessions logged.
import { html, useState, useEffect, useRef } from '../lib.js';
import { store } from '../store.js';
import { Sheet } from '../ui.js';
import { prepOn } from '../prep.js';
import { keepAwake, chime, unlockAudio } from '../awake.js';
import { posesOf, settingsOf, buildSteps, totalSeconds, logSession, sessionsOn } from '../posing.js';

export function PosingCard({ s, today }) {
  const [sheet, setSheet] = useState(''), [flash, setFlash] = useState('');
  if (!prepOn(s)) return null;
  const n = sessionsOn(s, today).length, mins = Math.max(1, Math.round(totalSeconds(s) / 60));
  return html`<div class="card tint mt16" id="posing-card"><div class="eyebrow">Posing practice</div>
    <div class="small mt8">${posesOf(s).length} poses · about ${mins} min${n ? ' · ' + n + ' session' + (n > 1 ? 's' : '') + ' today' : ''}</div>
    ${flash && html`<div class="small mt8" id="posing-saved">${flash}</div>`}
    <div class="grid2 bw mt12" style="gap:8px"><button class="btn block" id="posing-start" style="min-height:48px" onClick=${() => { unlockAudio(); setSheet('run'); setFlash(''); }}>Start</button>
    <button class="btn ghost block" id="posing-edit" style="min-height:48px" onClick=${() => setSheet('edit')}>Edit poses</button></div>
    ${sheet === 'run' && html`<${Runner} s=${s} today=${today} onClose=${(msg) => { setSheet(''); if (msg) setFlash(msg); }} />`}
    ${sheet === 'edit' && html`<${Editor} s=${s} onClose=${() => setSheet('')} />`}
  </div>`;
}
function Runner({ s, today, onClose }) {
  const steps = useRef(buildSteps(s)).current;
  const [i, setI] = useState(0), [left, setLeft] = useState(steps[0] ? steps[0].secs : 0), end = useRef(performance.now() + (steps[0] ? steps[0].secs * 1000 : 0));
  const idx = useRef(0), started = useRef(performance.now());
  useEffect(() => keepAwake(), []);
  useEffect(() => {
    if (!steps.length) return;
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((end.current - performance.now()) / 1000)); setLeft(l);
      if (l > 0) return;
      chime();
      if (idx.current + 1 >= steps.length) { clearInterval(t); finish(true); return; }
      idx.current += 1; end.current = performance.now() + steps[idx.current].secs * 1000; setI(idx.current); setLeft(steps[idx.current].secs);
    }, 250);
    return () => clearInterval(t);
  }, []);
  const finish = (all) => {
    const done = all ? steps[steps.length - 1].round : Math.max(0, steps[idx.current].round - 1);
    const secs = Math.round((performance.now() - started.current) / 1000);
    if (all || secs >= 10) store.update((d) => logSession(d, today, done, secs));
    onClose(all ? 'Practice saved. Nice work.' : secs >= 10 ? 'Practice saved.' : '');
  };
  const st = steps[i];
  return html`<${Sheet} title="Posing practice" onClose=${() => finish(false)}>
    ${!st ? html`<div class="small">Add a pose first.</div>` : html`<div style="text-align:center" role="timer" aria-live="off">
      <div class="small" id="posing-round">Round ${st.round} of ${settingsOf(s).rounds} · ${st.kind === 'hold' ? 'Hold' : 'Rest'}</div>
      <div id="posing-name" style="font-size:34px;font-weight:700;margin-top:12px">${st.name}</div>
      <div id="posing-left" style="font-size:96px;font-weight:700;line-height:1.1;margin-top:8px">${left}</div></div>`}
    <button class="btn ghost block mt16" id="posing-stop" style="min-height:48px" onClick=${() => finish(false)}>${st ? 'Stop' : 'Close'}</button></${Sheet}>`;
}
function Editor({ s, onClose }) {
  const [name, setName] = useState('');
  const poses = posesOf(s), cfg = settingsOf(s);
  const setP = (fn) => store.update((d) => { if (!d.posing || typeof d.posing !== 'object') d.posing = {}; fn(d.posing); });
  const setNum = (k, v) => setP((p) => { p[k] = Number(v); });
  const save = (list) => setP((p) => { p.poses = list.map((x) => ({ id: x.id, name: x.name })); });
  const add = () => { const t = name.replace(/\s+/g, ' ').trim().slice(0, 40); if (!t) return; save([...poses, { id: 'u' + performance.now().toString(36), name: t }]); setName(''); };
  return html`<${Sheet} title="My poses" onClose=${onClose}>
    ${poses.map((p) => html`<div class="row mt8" style="min-height:48px;align-items:center;justify-content:space-between"><span>${p.name}</span><button class="btn ghost pose-del" data-id=${p.id} aria-label=${'Remove ' + p.name} onClick=${() => save(poses.filter((x) => x.id !== p.id))}>Remove</button></div>`)}
    <label class="small mt12" style="display:block" for="pz-name">Add a pose</label>
    <input id="pz-name" class="input" value=${name} onInput=${(e) => setName(e.target.value)} style="min-height:48px" maxlength="40" />
    <button class="btn block mt12" id="pz-add" onClick=${add}>Add pose</button>
    <label class="small mt16" style="display:block" for="pz-hold">Hold (seconds)</label>
    <input id="pz-hold" class="input" type="number" inputmode="numeric" value=${cfg.hold} onChange=${(e) => setNum('hold', e.target.value)} style="min-height:48px" />
    <label class="small mt12" style="display:block" for="pz-rest">Rest (seconds)</label>
    <input id="pz-rest" class="input" type="number" inputmode="numeric" value=${cfg.rest} onChange=${(e) => setNum('rest', e.target.value)} style="min-height:48px" />
    <label class="small mt12" style="display:block" for="pz-rounds">Rounds</label>
    <input id="pz-rounds" class="input" type="number" inputmode="numeric" value=${cfg.rounds} onChange=${(e) => setNum('rounds', e.target.value)} style="min-height:48px" />
    <button class="btn ghost block mt16" id="pz-done" onClick=${onClose}>Done</button></${Sheet}>`;
}
