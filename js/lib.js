// Single place that pins the UI library: Preact + hooks + htm (tagged-template JSX), no build step.
// `html` is wrapped so every emoji a screen renders is shown in grey (owner colour rule; js/monoemoji.js).
import { html as rawHtml, h } from './vendor/preact-htm.js';
import { fixTree } from './monoemoji.js';
export const html = (strings, ...values) => fixTree(rawHtml(strings, ...values), h);
export {
  render, h, Component, useState, useEffect, useMemo, useRef, useCallback, useReducer
} from './vendor/preact-htm.js';
