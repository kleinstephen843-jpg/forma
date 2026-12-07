// Shared big-text check (U3, V1): runs in the page and returns what looks squeezed, clipped or broken.
export const bigCheck = (p) => p.evaluate(() => {
      const bad = []; const tb = document.querySelector('nav.tabbar'); const tbTop = tb ? tb.getBoundingClientRect().top : innerHeight;
      for (const el of document.querySelectorAll('main button, .screen button, .screen .btn, .screen a.btn, .sheet button, .sheet .btn, nav.tabbar button, nav.tabbar a')) {
        const bb = el.getBoundingClientRect(); if (!bb.width || !bb.height || getComputedStyle(el).visibility === 'hidden') continue;
        const text = (el.innerText || '').trim(); if (!text) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize); const words = text.split(/\s+/);
        const longest = Math.max(...words.map((w) => w.length));
        if (bb.width < Math.min(longest, 8) * fs * 0.42) bad.push(`"${text.slice(0, 24)}" squeezed to ${Math.round(bb.width)}px`);
        { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (t.length > 3 && !/\s/.test(t)) { const r = document.createRange(); r.selectNodeContents(n); if (new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) bad.push(`"${t.slice(0, 24)}" is split across lines`); } } }
        if (el.scrollWidth > el.clientWidth + 3 && getComputedStyle(el).overflow !== 'visible') bad.push(`"${text.slice(0, 24)}" clipped`);
      }
      for (const h of document.querySelectorAll('.screen h1, .screen h2, .screen h3, .sheet h2, .sheet h3')) {
        const bb = h.getBoundingClientRect(); if (!bb.width) continue; const fs = parseFloat(getComputedStyle(h).fontSize);
        const lines = Math.round(bb.height / (fs * 1.1)); const chars = h.innerText.trim().length;
        if (chars > 3 && lines >= chars / 2.5 && lines > 3) bad.push(`heading "${h.innerText.slice(0, 20)}" breaks into ${lines} lines`);
      }
      return { bad, side: document.documentElement.scrollWidth > innerWidth + 1, firstH: (() => { const h = document.querySelector('.screen h1, .screen h2'); return h ? Math.round(h.getBoundingClientRect().top) : null; })(), tbTop };
});
