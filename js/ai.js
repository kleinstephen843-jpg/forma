// AI food photo recognition. Photos go to the Kindstart Premium server, which asks Claude to estimate
// the foods, portions, calories and macros. Results are always shown as editable estimates.
import { scanMeal } from './premium.js';

export class ScanError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

/** Resize an image File/Blob to a JPEG data URL (max side `max` px). */
export async function shrinkImage(file, max = 1280, quality = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new ScanError('image', 'That photo couldn’t be opened. Try taking a new picture, or pick a JPG or PNG from Photos.'));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h);   // PNGs with transparency become white, not black
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Shrink a photo for the scanner, lowering quality if needed so the upload stays small and fast. */
export async function prepareScanPhoto(file) {
  let url = await shrinkImage(file, 1280, 0.85);
  if (url.length > 1_800_000) url = await shrinkImage(file, 1024, 0.75);
  if (url.length > 3_000_000) throw new ScanError('too_big', 'That photo is too large to send. Try a smaller one.');
  return url;
}

/** @returns {Promise<{is_food:boolean, meal_title:string, items:Array, notes:string, model:string, scansLeftToday?:number}>} */
export async function analyzeMealPhoto(dataUrl, { hint = '' } = {}) {
  let data;
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    throw new ScanError('offline', 'You’re offline right now. The photo scanner needs the internet, but you can still add your food by search.');
  try {
    data = await scanMeal(dataUrl, hint);
  } catch (e) {
    throw new ScanError(e.kind || 'unknown', e.message || 'The scan didn’t work this time. Please try again.');
  }
  if (!data || typeof data !== 'object') throw new ScanError('ai', 'The scanner sent back something unexpected. Please try again.');
  data.items = (Array.isArray(data.items) ? data.items : []).filter((it) => it && it.name).map((it) => ({
    name: String(it.name).slice(0, 80),
    portion: it.portion || '1 portion',
    grams: Math.round(it.grams || 0),
    calories: Math.round(it.calories || 0),
    protein: Math.round((it.protein_g ?? it.protein ?? 0) * 10) / 10,
    carbs: Math.round((it.carbs_g ?? it.carbs ?? 0) * 10) / 10,
    fat: Math.round((it.fat_g ?? it.fat ?? 0) * 10) / 10,
    confidence: it.confidence || 'medium',
  }));
  return data;
}
