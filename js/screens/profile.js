// PROFILE: personal info, goals & targets, AI scanner setup, units, backup, reset.
import { html, useState, useRef } from '../lib.js';
import { useStore, store } from '../store.js';
import { Icon, Sheet, NumInput, Seg, toast, Confirm, Notice } from '../ui.js';
import {
  GOALS, ACTIVITY, suggestTargets, currentTargets, latestProfile, heightLabel, weightOut, wUnit, CM_PER_IN, lbToKg, DOW, ymd,
} from '../calc.js';
import { EQUIP_OPTIONS, DIETS, EXPERIENCE } from './onboarding.js';

export function Profile({ params = {} }) {
  const s = useStore();
  const p = s.profile;
  const [sheet, setSheet] = useState(params.open === 'ai' ? 'ai' : null);
  const t = currentTargets(s);
  const lp = latestProfile(s);
  const goal = GOALS.find((g) => g.id === p.goal);

  const Row = ({ icon, label, value, onClick }) => html`<button class="list-item" style="width:100%;text-align:left" onClick=${onClick}>
    <span class="thumb" style="width:40px;height:40px;border-radius:12px"><${Icon} name=${icon} size=${20} /></span>
    <span class="grow"><b>${label}</b>${value && html`<div class="tiny">${value}</div>`}</span><${Icon} name="right" size=${18} /></button>`;

  return html`<div class="screen">
    <div class="topbar"><div><div class="eyebrow">Profile</div><h1>${p.name}</h1></div></div>

    <div class="hero-card">
      <div class="row between"><div><div class="small">Goal</div><h2 style="color:#fff">${goal?.emoji} ${goal?.label}</h2></div>
        <button class="btn white sm" onClick=${() => setSheet('edit')}>Edit</button></div>
      <div class="grid3 mt16">
        <div><div class="small">Age</div><b>${p.age}</b></div>
        <div><div class="small">Height</div><b>${heightLabel(p.heightCm, p.units)}</b></div>
        <div><div class="small">Weight</div><b>${weightOut(lp.weightKg, p.units)} ${wUnit(p.units)}</b></div>
      </div>
    </div>

    <div class="section-title"><h2>Daily targets</h2><button class="link" onClick=${() => setSheet('targets')}>Adjust</button></div>
    <div class="card">
      <div class="row between"><span class="small">Calories</span><b style="font-size:20px">${t.calories.toLocaleString()} kcal</b></div>
      <div class="grid3 mt12 center">
        <div><div class="tiny">Protein</div><b style="color:var(--protein)">${t.protein} g</b></div>
        <div><div class="tiny">Carbs</div><b style="color:#B38A2E">${t.carbs} g</b></div>
        <div><div class="tiny">Fat</div><b style="color:var(--fat)">${t.fat} g</b></div>
      </div>
      <div class="tiny mt12">${s.targets.auto !== false ? 'Calculated for you · updates when you log a new weight' : 'Custom targets'}</div>
    </div>

    <div class="section-title"><h2>Settings</h2></div>
    <div class="card" style="padding:4px 16px">
      <${Row} icon="sparkle" label="AI food scanner" value=${s.settings.apiKey ? 'Connected ✓' : 'Not set up — needs an API key'} onClick=${() => setSheet('ai')} />
      <${Row} icon="ruler" label="Units" value=${p.units === 'metric' ? 'Kilograms & centimeters' : 'Pounds & feet/inches'} onClick=${() => setSheet('units')} />
      <${Row} icon="download" label="Back up & restore" value="Save a copy of your data" onClick=${() => setSheet('backup')} />
      <${Row} icon="lock" label="Privacy" value="Your data stays on this phone" onClick=${() => setSheet('privacy')} />
    </div>

    <div class="card mt12" style="padding:4px 16px">
      <div class="list-item"><span class="grow small">Equipment</span><span class="small" style="color:var(--ink-2);text-align:right">${p.equipment.map((e) => EQUIP_OPTIONS.find((o) => o.id === e)?.label).join(', ')}</span></div>
      <div class="list-item"><span class="grow small">Workout days</span><span class="small" style="color:var(--ink-2)">${p.workoutDays.map((d) => DOW[d]).join(', ')}</span></div>
      <div class="list-item"><span class="grow small">Eating style</span><span class="small" style="color:var(--ink-2);text-align:right">${p.diet.join(', ')}</span></div>
      <div class="list-item"><span class="grow small">Experience</span><span class="small" style="color:var(--ink-2)">${EXPERIENCE.find((x) => x.id === p.experience)?.label}</span></div>
    </div>

    <button class="btn ghost block mt24" style="color:var(--danger)" onClick=${() => setSheet('reset')}>Erase all data</button>
    <p class="tiny center">Unfold · v1.0 · Not medical advice. Check with a doctor before starting a new exercise or diet plan.</p>

    ${sheet === 'edit' && html`<${EditProfileSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'targets' && html`<${TargetsSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'ai' && html`<${AiSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'units' && html`<${Sheet} title="Units" onClose=${() => setSheet(null)}>
      <${Seg} value=${p.units} onChange=${(v) => store.update((st) => { st.profile.units = v; })} options=${[{ id: 'imperial', label: 'lb / ft / in' }, { id: 'metric', label: 'kg / cm' }]} />
      <p class="tiny mt12">Your data is stored precisely, so switching back and forth loses nothing.</p>
      <button class="btn block mt12" onClick=${() => setSheet(null)}>Done</button></${Sheet}>`}
    ${sheet === 'backup' && html`<${BackupSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'privacy' && html`<${Sheet} title="Privacy" onClose=${() => setSheet(null)}>
      <p>Everything in Unfold — your profile, diary, workouts, weight, measurements and progress photos — is saved <b>only in this phone’s browser storage</b>. There is no account and no server.</p>
      <p>The one exception: when you use the <b>AI food scanner</b>, that meal photo is sent to Anthropic’s API to be analyzed. Nothing else is sent with it.</p>
      <p class="small">Because data lives on this phone, clearing your browser data or deleting the app removes it. Use <b>Back up & restore</b> now and then.</p>
      <button class="btn block" onClick=${() => setSheet(null)}>Got it</button></${Sheet}>`}
    ${sheet === 'reset' && html`<${Confirm} title="Erase everything?" message="This permanently deletes your profile, diary, workouts, history and measurements from this phone. It cannot be undone."
      confirmLabel="Erase all data" onClose=${() => setSheet(null)} onConfirm=${() => { store.reset(); indexedDB.deleteDatabase('unfold-photos'); }} />`}
  </div>`;
}

function EditProfileSheet({ onClose }) {
  const s = useStore();
  const p = s.profile;
  const imperial = p.units !== 'metric';
  const totalIn = Math.round(p.heightCm / CM_PER_IN);
  const [f, setF] = useState({
    ...p, ft: Math.floor(totalIn / 12), inch: totalIn % 12, cm: Math.round(p.heightCm),
  });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (k, v) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  function save() {
    const heightCm = imperial ? (Number(f.ft) * 12 + Number(f.inch || 0)) * CM_PER_IN : Number(f.cm);
    store.update((st) => {
      st.profile = { ...st.profile, name: f.name.trim() || st.profile.name, age: Number(f.age), sex: f.sex, heightCm,
        goal: f.goal, activity: f.activity, experience: f.experience,
        equipment: f.equipment.length ? f.equipment : ['none'], workoutDays: [...f.workoutDays].sort(), diet: f.diet.length ? f.diet : ['No preference'] };
    });
    toast('Profile updated'); onClose();
  }
  return html`<${Sheet} title="Edit profile" onClose=${onClose} full>
    <label class="field"><span>Name</span><input class="input" value=${f.name} onInput=${(e) => set('name', e.target.value)} /></label>
    <div class="grid2">
      <label class="field"><span>Age</span><${NumInput} value=${f.age} onChange=${(v) => set('age', v)} unit="yrs" ariaLabel="Age" /></label>
      <label class="field"><span>Formula</span><select class="input" value=${f.sex} onChange=${(e) => set('sex', e.target.value)}><option value="female">Female</option><option value="male">Male</option></select></label>
    </div>
    ${imperial
      ? html`<label class="field"><span>Height</span><div class="grid2"><${NumInput} value=${f.ft} onChange=${(v) => set('ft', v)} unit="ft" ariaLabel="Feet" /><${NumInput} value=${f.inch} onChange=${(v) => set('inch', v)} unit="in" ariaLabel="Inches" /></div></label>`
      : html`<label class="field"><span>Height</span><${NumInput} value=${f.cm} onChange=${(v) => set('cm', v)} unit="cm" ariaLabel="Height" /></label>`}
    <p class="tiny" style="margin-top:-6px">To update your weight, log it in Progress.</p>
    <label class="field"><span>Goal</span><select class="input" value=${f.goal} onChange=${(e) => set('goal', e.target.value)}>${GOALS.map((g) => html`<option value=${g.id}>${g.label}</option>`)}</select></label>
    <label class="field"><span>Daily activity</span><select class="input" value=${f.activity} onChange=${(e) => set('activity', e.target.value)}>${ACTIVITY.map((g) => html`<option value=${g.id}>${g.label}</option>`)}</select></label>
    <label class="field"><span>Experience</span><select class="input" value=${f.experience} onChange=${(e) => set('experience', e.target.value)}>${EXPERIENCE.map((g) => html`<option value=${g.id}>${g.label}</option>`)}</select></label>
    <div class="field"><span class="small" style="font-weight:600;display:block;margin:0 2px 8px">Equipment</span>
      <div class="chips">${EQUIP_OPTIONS.map((o) => html`<button class=${'chip sm' + (f.equipment.includes(o.id) ? ' on' : '')} onClick=${() => toggle('equipment', o.id)}>${o.label}</button>`)}</div></div>
    <div class="field"><span class="small" style="font-weight:600;display:block;margin:0 2px 8px">Preferred workout days</span>
      <div class="chips">${[1, 2, 3, 4, 5, 6, 0].map((d) => html`<button class=${'chip sm' + (f.workoutDays.includes(d) ? ' on' : '')} onClick=${() => toggle('workoutDays', d)}>${DOW[d]}</button>`)}</div></div>
    <div class="field"><span class="small" style="font-weight:600;display:block;margin:0 2px 8px">Eating style</span>
      <div class="chips">${DIETS.map((d) => html`<button class=${'chip sm' + (f.diet.includes(d) ? ' on' : '')} onClick=${() => toggle('diet', d)}>${d}</button>`)}</div></div>
    <button class="btn block mt12" onClick=${save}>Save changes</button>
  </${Sheet}>`;
}

function TargetsSheet({ onClose }) {
  const s = useStore();
  const sug = suggestTargets(latestProfile(s));
  const [auto, setAuto] = useState(s.targets.auto !== false);
  const [f, setF] = useState(auto ? sug : s.targets);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v === '' ? '' : Math.round(v) }));
  const macroCal = (+f.protein || 0) * 4 + (+f.carbs || 0) * 4 + (+f.fat || 0) * 9;
  function save() {
    store.update((st) => { st.targets = auto ? { auto: true, ...sug } : { auto: false, calories: +f.calories, protein: +f.protein, carbs: +f.carbs, fat: +f.fat }; });
    toast('Targets saved'); onClose();
  }
  return html`<${Sheet} title="Daily targets" onClose=${onClose}>
    <${Seg} value=${auto ? 'auto' : 'custom'} onChange=${(v) => { setAuto(v === 'auto'); if (v === 'auto') setF(sug); }}
      options=${[{ id: 'auto', label: 'Recommended' }, { id: 'custom', label: 'Custom' }]} />
    ${auto ? html`<div class="card mt12">
        <div class="row between"><span>Calories</span><b>${sug.calories} kcal</b></div>
        <div class="row between mt8"><span>Protein</span><b>${sug.protein} g</b></div>
        <div class="row between mt8"><span>Carbs</span><b>${sug.carbs} g</b></div>
        <div class="row between mt8"><span>Fat</span><b>${sug.fat} g</b></div>
        <div class="divider"></div>
        <div class="tiny">Resting energy ≈ ${sug.bmr} kcal · Maintenance ≈ ${sug.tdee} kcal. Based on your age, height, latest weight, activity and goal.</div>
      </div>`
      : html`<div class="mt12">
        <label class="field"><span>Calories</span><${NumInput} value=${f.calories} onChange=${set('calories')} unit="kcal" ariaLabel="Calories" /></label>
        <div class="grid3">
          <label class="field"><span>Protein</span><${NumInput} value=${f.protein} onChange=${set('protein')} unit="g" ariaLabel="Protein" /></label>
          <label class="field"><span>Carbs</span><${NumInput} value=${f.carbs} onChange=${set('carbs')} unit="g" ariaLabel="Carbs" /></label>
          <label class="field"><span>Fat</span><${NumInput} value=${f.fat} onChange=${set('fat')} unit="g" ariaLabel="Fat" /></label>
        </div>
        <p class="tiny">Your macros add up to ${Math.round(macroCal)} kcal${Math.abs(macroCal - f.calories) > 50 ? ` — that’s ${Math.round(macroCal - f.calories) > 0 ? 'more' : 'less'} than your calorie target` : ' ✓'}.</p>
      </div>`}
    <button class="btn block mt12" disabled=${!auto && !(f.calories > 0)} onClick=${save}>Save</button>
  </${Sheet}>`;
}

function AiSheet({ onClose }) {
  const s = useStore();
  const [key, setKey] = useState(s.settings.apiKey || '');
  const [show, setShow] = useState(false);
  const looksRight = !key || key.trim().startsWith('sk-ant-');
  return html`<${Sheet} title="AI food scanner" onClose=${onClose}>
    <p style="margin-top:-4px">The photo scanner uses <b>Claude</b>, Anthropic’s AI, to recognize foods and estimate portions, calories and macros.</p>
    <div class="card flat">
      <b>To turn it on:</b>
      <ol class="small" style="padding-left:18px;margin:8px 0 0;color:var(--ink-2)">
        <li>Go to <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a> and create an account.</li>
        <li>Add a small amount of credit (scans cost a few cents each).</li>
        <li>Create an API key and paste it below.</li>
      </ol>
    </div>
    <label class="field mt16"><span>Anthropic API key</span>
      <div class="input-unit"><input class="input" type=${show ? 'text' : 'password'} autocomplete="off" spellcheck="false"
        placeholder="sk-ant-…" value=${key} onInput=${(e) => setKey(e.target.value)} />
        <em><button aria-label=${show ? 'Hide key' : 'Show key'} onClick=${() => setShow(!show)} style="color:var(--muted)">${show ? 'Hide' : 'Show'}</button></em></div></label>
    ${!looksRight && html`<${Notice} kind="warn">Anthropic keys usually start with “sk-ant-”. Double-check you copied the whole key.</${Notice}>`}
    <${Notice} kind="info">The key is saved only on this phone. Meal photos go directly from this phone to Anthropic — not through any other server.</${Notice}>
    <div class="grid2 mt16">
      ${s.settings.apiKey ? html`<button class="btn danger" onClick=${() => { store.update((st) => { st.settings.apiKey = ''; }); setKey(''); toast('Key removed'); }}>Remove key</button>` : html`<button class="btn secondary" onClick=${onClose}>Cancel</button>`}
      <button class="btn" disabled=${!key.trim()} onClick=${() => { store.update((st) => { st.settings.apiKey = key.trim(); }); toast('Scanner connected'); onClose(); }}>Save key</button>
    </div>
    <p class="tiny mt12">Model: ${s.settings.model}. Results are always shown as estimates you can edit before saving.</p>
  </${Sheet}>`;
}

function BackupSheet({ onClose }) {
  const fileRef = useRef();
  const [err, setErr] = useState(null);
  function exportData() {
    const data = { ...store.get(), settings: { ...store.get().settings, apiKey: '' }, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `unfold-backup-${ymd()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Backup file created');
  }
  async function importData(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || data.version !== 1 || !data.profile) throw new Error();
      const key = store.get().settings.apiKey;
      store.replace({ ...data, settings: { ...data.settings, apiKey: key } });
      toast('Data restored'); onClose();
    } catch { setErr('That file isn’t a Unfold backup.'); }
  }
  return html`<${Sheet} title="Back up & restore" onClose=${onClose}>
    <p style="margin-top:-4px">Save a backup file of your profile, diary, workouts and progress. Photos and your API key aren’t included.</p>
    <button class="btn block" onClick=${exportData}><${Icon} name="download" size=${18} /> Download backup</button>
    <input ref=${fileRef} type="file" accept="application/json,.json" hidden onChange=${importData} />
    <button class="btn secondary block mt8" onClick=${() => fileRef.current.click()}><${Icon} name="upload" size=${18} /> Restore from file</button>
    ${err && html`<div class="mt12"><${Notice} kind="err">${err}</${Notice}></div>`}
    <p class="tiny mt12">Restoring replaces what’s currently in the app.</p>
  </${Sheet}>`;
}
