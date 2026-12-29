// BARCODE: look up a packaged food on Open Food Facts (free public API, no key).
// Everything here fails softly: offline or unknown codes just return null / a reason.
const OFF = 'https://world.openfoodfacts.org/api/v2/product/';
const FIELDS = 'product_name,brands,serving_size,serving_quantity,nutriments';

export function cleanCode(s) { return String(s || '').replace(/\D/g, ''); }
export function validCode(s) { const c = cleanCode(s); return c.length >= 8 && c.length <= 14; }

const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const rnd1 = (n) => Math.round(n * 10) / 10;

// Turn an Open Food Facts product into { name, serving, calories, protein, carbs, fat } or null.
export function parseProduct(p) {
  if (!p || !p.nutriments) return null;
  const n = p.nutriments;
  const qty = num(p.serving_quantity);
  let kcal100 = num(n['energy-kcal_100g']);
  if (kcal100 == null && num(n['energy_100g']) != null) kcal100 = num(n['energy_100g']) / 4.184; // kJ
  const per = (k) => num(n[k + '_100g']);
  let calories, protein, carbs, fat, serving, exact = false;
  // E4.3: the label's own per-serving numbers win over a scaled per-100 g figure whenever the product lists them.
  const sv = (k) => num(n[k + '_serving']);
  const kcalS = sv('energy-kcal') != null ? sv('energy-kcal') : (sv('energy') != null ? sv('energy') / 4.184 : null);
  if (kcalS != null && sv('proteins') != null && sv('carbohydrates') != null && sv('fat') != null && (p.serving_size || qty)) {
    calories = kcalS; protein = sv('proteins'); carbs = sv('carbohydrates'); fat = sv('fat'); exact = true;
    serving = String(p.serving_size || qty + ' g').trim();
  } else if (qty && qty > 0 && kcal100 != null) {
    const f = qty / 100;
    calories = kcal100 * f; protein = (per('proteins') || 0) * f; carbs = (per('carbohydrates') || 0) * f; fat = (per('fat') || 0) * f;
    serving = (p.serving_size || qty + ' g').trim();
  } else if (kcal100 != null) {
    calories = kcal100; protein = per('proteins') || 0; carbs = per('carbohydrates') || 0; fat = per('fat') || 0;
    serving = '100 g';
  } else return null;
  const name = [p.brands && p.brands.split(',')[0].trim(), (p.product_name || '').trim()].filter(Boolean).join(' ');
  if (!name) return null;
  return { name: name.slice(0, 80), serving, calories: Math.round(calories), protein: rnd1(protein), carbs: rnd1(carbs), fat: rnd1(fat), ...(exact ? { exact: true } : {}) };
}

// -> { ok:true, food } | { ok:false, reason:'offline'|'notfound'|'error' }
export async function lookupBarcode(code, fetchFn = fetch) {
  const c = cleanCode(code);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 9000);
    const r = await fetchFn(`${OFF}${c}.json?fields=${FIELDS}`, { signal: ctl.signal }); clearTimeout(t);
    if (r.status === 404) return { ok: false, reason: 'notfound' };
    if (!r.ok) return { ok: false, reason: 'error' };
    const j = await r.json();
    const food = j && j.status === 1 ? parseProduct(j.product) : null;
    return food ? { ok: true, food: { ...food, barcode: c } } : { ok: false, reason: 'notfound' };
  } catch { return { ok: false, reason: typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error' }; }
}

// Live camera reading. Uses the built-in BarcodeDetector when present, else loads ZXing on demand.
// Returns stop(). onCode(code) is called once. Throws if the camera is unavailable.
export async function startScanning(video, onCode) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  video.srcObject = stream; video.setAttribute('playsinline', ''); await video.play().catch(() => {});
  let on = true, done = false;
  const finish = (c) => { if (!on || done) return; done = true; onCode(c); };
  let ctrl = null;
  if ('BarcodeDetector' in window) {
    const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
    (async function loop() {
      while (on && !done) {
        try { const r = await det.detect(video); if (r[0]) return finish(r[0].rawValue); } catch {}
        await new Promise((r) => setTimeout(r, 250));
      }
    })();
  } else {
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm');
      const reader = new mod.BrowserMultiFormatReader();
      ctrl = await reader.decodeFromVideoElement(video, (res) => { if (res) finish(res.getText()); });
    } catch { /* typing the number still works */ }
  }
  return () => { on = false; try { ctrl && ctrl.stop(); } catch {} stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
}
