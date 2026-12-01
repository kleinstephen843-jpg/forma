// AI food photo recognition with Claude (Anthropic API, vision + structured JSON output).
//
// How it works:
//  1. The photo is shrunk on the phone (max 1280px JPEG) to keep it fast and cheap.
//  2. It is sent, with the user's own Anthropic API key, straight from the phone to api.anthropic.com.
//  3. Claude returns a JSON list of foods with portion + calorie/macro ESTIMATES.
//  4. The app shows them as editable estimates; nothing is saved until she confirms.
//
// Credentials needed: an Anthropic API key (console.anthropic.com → API keys), entered in
// Profile → AI food scanner. It is stored only on this phone.

const SDK_URL = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@0.136.0/+esm';
let sdkPromise;
const loadSdk = () => (sdkPromise ||= import(SDK_URL).then((m) => m.default || m.Anthropic));

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['is_food', 'meal_title', 'items', 'notes'],
  properties: {
    is_food: { type: 'boolean', description: 'false if the photo does not show food or drink' },
    meal_title: { type: 'string', description: 'short friendly name for the meal, e.g. "Salmon with rice and broccoli"' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'portion', 'grams', 'calories', 'protein_g', 'carbs_g', 'fat_g', 'confidence'],
        properties: {
          name: { type: 'string' },
          portion: { type: 'string', description: 'household measure, e.g. "1 cup", "4 oz fillet", "2 slices"' },
          grams: { type: 'number' },
          calories: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
      },
    },
    notes: { type: 'string', description: 'one or two short sentences on what was uncertain (hidden oils, sauces, portion depth)' },
  },
};

const SYSTEM = `You are a careful nutrition estimator inside a personal fitness app.
Look at the meal photo and list each distinct food or drink you can see.
For each item, estimate the portion actually shown on the plate (use plate size, utensils and hands for scale),
then estimate calories, protein, carbohydrate and fat for that portion using typical USDA-style values.
Include likely cooking oil, butter, dressing or sauce as its own item when it is visible or very likely.
Be realistic rather than optimistic: do not round portions down. Use "low" confidence when food is hidden or ambiguous.
If the photo is not food, set is_food to false and return no items.
These are estimates the user will review and correct, so keep names short and plain (e.g. "Grilled chicken breast").`;

export function hasKey(state) {
  return !!state.settings?.apiKey?.trim();
}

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

/**
 * Send a meal photo to Claude and get back estimated foods.
 * @returns {Promise<{is_food:boolean, meal_title:string, items:Array, notes:string, model:string}>}
 */
export async function analyzeMealPhoto(dataUrl, { apiKey, model = 'claude-opus-5-5', hint = '' }) {
  if (!apiKey) throw new ScanError('nokey', 'Add your Anthropic API key in Profile to use the photo scanner.');
  // Development-only hook for testing the review screen on localhost; never active on a real phone.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__unfoldScanMock) return structuredClone(window.__unfoldScanMock);
  if (!navigator.onLine) throw new ScanError('offline', 'You’re offline. Connect to the internet to scan a photo, or add food manually.');

  let Anthropic;
  try {
    Anthropic = await loadSdk();
  } catch {
    throw new ScanError('offline', 'Couldn’t load the AI library. Check your internet connection and try again.');
  }

  const client = new Anthropic({ apiKey: apiKey.trim(), dangerouslyAllowBrowser: true, maxRetries: 2 });
  const base64 = dataUrl.split(',')[1];

  let response;
  try {
    response = await client.beta.messages.create({
      model,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
          { type: 'text', text: hint ? `Extra detail from the user: ${hint}` : 'Estimate the foods in this meal.' },
        ],
      }],
    });
  } catch (e) {
    console.error('Food scan failed:', e);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
      throw new ScanError('auth', 'Your API key wasn’t accepted. Check it in Profile → AI food scanner.');
    }
    if (e instanceof Anthropic.RateLimitError) {
      throw new ScanError('rate', 'The AI service is busy right now. Please try again in a minute.');
    }
    if (e instanceof Anthropic.BadRequestError) {
      const msg = String(e.message || '');
      if (/credit|billing|balance/i.test(msg)) throw new ScanError('billing', 'Your Anthropic account is out of credits. Add credits at console.anthropic.com.');
      throw new ScanError('request', 'The AI couldn’t read that photo. Try a clearer picture.');
    }
    if (e instanceof Anthropic.APIConnectionError) {
      throw new ScanError('offline', 'Couldn’t reach the AI service. Check your connection and try again.');
    }
    if (e instanceof Anthropic.APIError) {
      throw new ScanError('server', 'The AI service had a problem. Please try again.');
    }
    throw new ScanError('unknown', 'Something went wrong while scanning. Please try again.');
  }

  if (response.stop_reason === 'refusal') {
    throw new ScanError('refusal', 'The AI couldn’t analyze this photo. Try another picture or add food manually.');
  }
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ScanError('parse', 'The AI response was incomplete. Please try again.');
  }
  data.items = (data.items || []).map((it) => ({
    name: it.name,
    portion: it.portion,
    grams: Math.round(it.grams || 0),
    calories: Math.round(it.calories || 0),
    protein: Math.round((it.protein_g || 0) * 10) / 10,
    carbs: Math.round((it.carbs_g || 0) * 10) / 10,
    fat: Math.round((it.fat_g || 0) * 10) / 10,
    confidence: it.confidence || 'medium',
  }));
  data.model = response.model;
  return data;
}
