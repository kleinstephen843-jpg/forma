// Friendly crash screen + in-memory record of the last error (shown in Profile > About).
import { html, Component } from './lib.js';
import { Art } from './ui.js';

let last = null;
export function lastError() { return last; }
export function recordError(err, where) {
  const e = err && err.reason !== undefined ? err.reason : err;
  last = { when: new Date().toISOString(), where: where || 'app', message: String((e && e.message) || e || 'Unknown error').slice(0, 300) };
}
window.addEventListener('error', (ev) => recordError(ev.error || ev.message, 'window'));
window.addEventListener('unhandledrejection', (ev) => recordError(ev.reason, 'promise'));

export class ErrorBoundary extends Component {
  state = { failed: false };
  componentDidCatch(err) { recordError(err, 'screen'); this.setState({ failed: true }); }
  render() {
    if (!this.state.failed) return this.props.children;
    return html`<main style="display:flex;align-items:center;justify-content:center;min-height:100dvh;padding:24px">
      <div class="card center" style="max-width:420px">
        <${Art} name="warn" />
        <h2>Kindstart needs a quick reload</h2>
        <p>Your data is safe. It’s saved on this phone. Reloading usually fixes it.</p>
        <button class="btn block" onClick=${() => location.reload()}>Reload Kindstart</button>
        <button class="btn ghost block mt12" onClick=${() => this.setState({ failed: false })}>Try again</button>
      </div></main>`;
  }
}
