#!/usr/bin/env node
// Logic tests for game rules (no browser needed).  node tests/logic.mjs
import { readFileSync } from 'node:fs';
import { hitResult, applyHit, changeHearts, rollDrops, attackFor } from '../src/systems/rules.js';
import { SONGS, trackLengths } from '../src/core/songs.js';

let fails = 0, count = 0;
function eq(name, got, want) {
  count++;
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fails++; console.error(`✗ ${name}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); }
}

const runes = JSON.parse(readFileSync(new URL('../data/runes.json', import.meta.url)));
const peck = attackFor(runes, 'base');
const frost = attackFor(runes, 'frost');
const wind = attackFor(runes, 'wind');

eq('peck does 1 damage', hitResult(peck, { hp: 3, frozenMs: 0 }), { damage: 1, freezeMs: 0, shatter: false });
eq('frost freezes', hitResult(frost, { hp: 3, frozenMs: 0 }).freezeMs, 3200);
eq('peck shatters a frozen enemy for double damage', hitResult(peck, { hp: 3, frozenMs: 1000 }), { damage: 2, freezeMs: 0, shatter: true });
eq('wind shatters too', hitResult(wind, { hp: 3, frozenMs: 500 }).shatter, true);
eq('frost on frozen just refreezes', hitResult(frost, { hp: 3, frozenMs: 500 }), { damage: 1, freezeMs: 3200, shatter: false });
eq('applyHit lowers hp', applyHit({ hp: 3 }, { damage: 1, freezeMs: 3200 }), { hp: 2, defeated: false, frozenMs: 3200 });
eq('applyHit defeats at 0 and does not freeze', applyHit({ hp: 1 }, { damage: 2, freezeMs: 3200 }), { hp: 0, defeated: true, frozenMs: 0 });
eq('hearts floor at 0', changeHearts(1, 3, -2), 0);
eq('hearts cap at max', changeHearts(3, 3, 1), 3);
eq('heart heals', changeHearts(1, 3, 1), 2);
eq('drops: rune always, heart by chance (hit)', rollDrops({ rune: 'wind', heartChance: 0.25 }, () => 0.1), { rune: 'wind', heart: true });
eq('drops: heart by chance (miss)', rollDrops({ rune: 'wind', heartChance: 0.25 }, () => 0.9), { rune: 'wind', heart: false });
eq('drops: no rune', rollDrops({ heartChance: 0 }, () => 0), { rune: null, heart: false });
eq('unknown rune falls back to peck', attackFor(runes, 'nope').kind, 'peck');

// every song: all tracks loop with the same length, and only known instruments
for (const [name, song] of Object.entries(SONGS)) {
  const lens = trackLengths(song);
  eq(`song ${name}: tracks have equal length`, lens.every((l) => l === lens[0]), true);
  eq(`song ${name}: known instruments`, song.tracks.every((t) => ['bell', 'pluck', 'flute', 'bass'].includes(t.inst)), true);
}

if (fails) { console.error(`✗ ${fails}/${count} logic tests failed`); process.exit(1); }
console.log(`✓ ${count} logic tests passed`);
