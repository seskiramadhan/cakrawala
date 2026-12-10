// Versioned save in localStorage. Each save stores its version; old saves are upgraded, never broken.

const KEY = 'cakrawala.save';
export const SAVE_VERSION = 5;

function fresh() {
  return {
    version: SAVE_VERSION,
    village: { built: ['nest', 'questBoard'] },
    clans: { celepuk: 0, elang: 0, murai: 0, bangau: 0 },
    map: { unlocked: ['village', 'cloudKingdom'] },
    rune: 'base',
    shards: [],
    bosses: {},
    quests: {},
  };
}

// version n -> n+1 upgrades go here, e.g. 1: (s) => { s.newThing = 0; s.version = 2; return s; }
const UPGRADES = {
  1: (s) => { s.map = { unlocked: ['village', 'cloudKingdom'] }; s.version = 2; return s; },
  2: (s) => { s.rune = 'base'; s.version = 3; return s; },
  3: (s) => { s.shards = []; s.bosses = {}; s.version = 4; return s; },
  4: (s) => { s.quests = {}; s.version = 5; return s; },
};

let state = null;

export function loadSave() {
  if (state) return state;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
  if (!s || typeof s.version !== 'number') s = fresh();
  while (s.version < SAVE_VERSION && UPGRADES[s.version]) s = UPGRADES[s.version](s);
  state = s;
  return state;
}

export function writeSave() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}

// For reviewing: ?village=full shows every building as built (not saved).
export function villageBuilt() {
  const s = loadSave();
  const full = new URLSearchParams(location.search).get('village') === 'full';
  return new Set(full ? ['nest', 'questBoard', 'runeShrine', 'shop', 'healer', 'arena'] : s.village.built);
}

export function islandUnlocked(id) {
  return loadSave().map.unlocked.includes(id);
}
