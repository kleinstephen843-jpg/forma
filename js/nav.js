// Tiny navigation bus so any screen can switch tabs.
const listeners = new Set();
export const nav = {
  state: { tab: 'home', params: {} },
  go(tab, params = {}) {
    nav.state = { tab, params };
    listeners.forEach((l) => l(nav.state));
    window.scrollTo({ top: 0 });
    try { history.replaceState(null, '', '#' + tab); } catch {}
  },
  listen(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
