// "Update ready" button. The code knows its own version (src/version.js); version.json on the
// server says the latest. When they differ, a button appears. Tapping it refreshes every game
// file in the browser cache, then reloads, so a home-screen app gets the new version cleanly.

import { VERSION } from '../version.js';
import { t, onLanguageChange } from './i18n.js';

const CHECK_EVERY_MS = 90 * 1000;
let latest = null;
let busy = false;

async function fetchLatest() {
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null; // offline: try again later
  }
}

function button() { return document.getElementById('update'); }

function render() {
  const b = button();
  if (!b) return;
  b.textContent = busy ? t('update.loading') : t('update.ready');
  b.hidden = !latest;
}

async function check() {
  if (busy) return;
  const info = await fetchLatest();
  if (info && info.version && info.version !== VERSION) {
    latest = info;
    render();
  }
}

async function applyUpdate() {
  if (busy || !latest) return;
  busy = true;
  render();
  const files = ['index.html', ...(latest.files || [])];
  // refresh the browser's copy of every file, a few at a time
  for (let i = 0; i < files.length; i += 6) {
    await Promise.all(files.slice(i, i + 6).map((f) => fetch(f, { cache: 'reload' }).catch(() => null)));
  }
  location.reload();
}

export function startUpdateChecks() {
  const b = button();
  if (!b) return;
  b.addEventListener('click', (e) => { e.stopPropagation(); applyUpdate(); });
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  b.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  onLanguageChange(render);
  check();
  setInterval(check, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
}

export { VERSION };
