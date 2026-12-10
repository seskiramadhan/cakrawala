// All game text comes from lang/<code>.json. Never hard-code text in the game.

export const LANGUAGES = ['en', 'id'];
const STORE_KEY = 'cakrawala.lang';

const tables = {};
let current = 'en';
const listeners = new Set();

function pickStart() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch (e) { /* storage may be blocked */ }
  const device = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return device.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export async function loadLanguages() {
  await Promise.all(LANGUAGES.map(async (code) => {
    const res = await fetch(`lang/${code}.json`);
    if (!res.ok) throw new Error(`Missing lang/${code}.json`);
    tables[code] = await res.json();
  }));
  setLanguage(pickStart(), false);
}

export function t(key) {
  const value = tables[current]?.[key] ?? tables.en?.[key];
  return value ?? key;
}

// Text with {placeholders}: tf('toast.jobDone', { clan: 'Wangsa Elang' })
export function tf(key, vars = {}) {
  return t(key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? (typeof vars[k] === 'number' ? formatNumber(vars[k]) : vars[k]) : m));
}

export function getLanguage() { return current; }

export function setLanguage(code, remember = true) {
  if (!LANGUAGES.includes(code)) return;
  current = code;
  document.documentElement.lang = code;
  if (remember) {
    try { localStorage.setItem(STORE_KEY, code); } catch (e) { /* ignore */ }
  }
  listeners.forEach((fn) => fn(code));
}

export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Numbers follow the language: id 10.000 / 0,5 — en 10,000 / 0.5
export function formatNumber(n) {
  return new Intl.NumberFormat(current === 'id' ? 'id-ID' : 'en-US').format(n);
}
