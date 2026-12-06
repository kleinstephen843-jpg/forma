// Re-checks every YouTube video id stored in js/data/recipes*.js with YouTube's public oEmbed endpoint.
// Usage: node tools/check-videos.mjs      Prints every dead id (and the recipe it belongs to). Exit code 1 if any are dead.
// Needs network access. It sends only the public video id to youtube.com, nothing else.
import { RECIPES } from '../js/data/recipes.js';

const dead = [], ok = [];
const ids = Object.entries(RECIPES).filter(([, r]) => r.video && typeof r.video === 'object' && r.video.id).map(([rid, r]) => [rid, r.video]);
for (const [rid, v] of ids) {
  try {
    const res = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v.id) + '&format=json');
    const body = res.ok ? await res.json() : null;
    if (res.ok && body && body.title) ok.push(rid);
    else dead.push(`${rid}  ${v.id}  HTTP ${res.status}  (${v.title})`);
  } catch (e) { dead.push(`${rid}  ${v.id}  network error: ${e.message}`); }
}
console.log(`${ok.length} of ${ids.length} videos are playable.`);
if (dead.length) { console.log('DEAD OR UNREACHABLE:'); for (const d of dead) console.log('  ' + d); process.exit(1); }
console.log('check-videos OK');
