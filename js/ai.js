// AI food photo recognition. Photos go to the Unfold Premium server, which asks Claude to estimate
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
      i.onerror = () => rej(new ScanError('image', 'That file could not be opened as a picture.'));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** @returns {Promise<{is_food:boolean, meal_title:string, items:Array, notes:string, model:string, scansLeftToday?:number}>} */
export async function analyzeMealPhoto(dataUrl, { hint = '' } = {}) {
  let data;
  try {
    data = await scanMeal(dataUrl, hint);
  } catch (e) {
    throw new ScanError(e.kind || 'unknown', e.message || 'Something went wrong while scanning. Please try again.');
  }
  data.items = (data.items || []).map((it) => ({
    name: it.name,
    portion: it.portion,
    grams: Math.round(it.grams || 0),
    calories: Math.round(it.calories || 0),
    protein: Math.round((it.protein_g ?? it.protein ?? 0) * 10) / 10,
    carbs: Math.round((it.carbs_g ?? it.carbs ?? 0) * 10) / 10,
    fat: Math.round((it.fat_g ?? it.fat ?? 0) * 10) / 10,
    confidence: it.confidence || 'medium',
  }));
  return data;
}
