#!/usr/bin/env node
// Logic tests for game rules (no browser needed).  node tests/logic.mjs
import { readFileSync } from 'node:fs';
import { hitResult, applyHit, changeHearts, rollDrops, attackFor } from '../src/systems/rules.js';
import { SONGS, trackLengths } from '../src/core/songs.js';
import { ensureQuests, record, isReady, turnIn, currentJob, allDone } from '../src/systems/quests.js';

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

// quests and village growth
const quests = JSON.parse(readFileSync(new URL('../data/quests.json', import.meta.url)));
const save = { village: { built: ['nest', 'questBoard'] }, clans: {}, bosses: {} };
ensureQuests(save, quests);
eq('quests start at step 0', save.quests.elang, { step: 0, progress: 0, met: false });
for (let i = 0; i < 4; i++) record(save, quests, 'defeat', 'stormPuff');
eq('4 puffs: hawk job not ready', isReady(save, quests, 'elang'), false);
eq('a drizzle drop does not count for the hawks', record(save, quests, 'defeat', 'drizzleDrop').map((m) => m.clan), ['murai']);
eq('5th puff makes it ready', record(save, quests, 'defeat', 'stormPuff')[0].ready, true);
eq('extra puffs do not overcount', record(save, quests, 'defeat', 'stormPuff').length, 0);
eq('turn in moves to the boss job', turnIn(save, quests, 'elang').next.type, 'boss');
eq('turn in when not ready does nothing', turnIn(save, quests, 'celepuk'), null);
record(save, quests, 'boss', 'grumbleNimbus');
eq('last job builds the arena', turnIn(save, quests, 'elang').built, 'arena');
eq('arena in the village', save.village.built.includes('arena'), true);
eq('hawks all done', allDone(save, quests, 'elang'), true);
eq('no job after all done', currentJob(save, quests, 'elang'), null);
eq('clan reputation went up twice', save.clans.elang, 2);
// boss beaten before the job started counts at once
const s2 = { village: { built: [] }, clans: {}, bosses: { grumbleNimbus: true } };
ensureQuests(s2, quests);
for (let i = 0; i < 5; i++) record(s2, quests, 'defeat', 'stormPuff');
turnIn(s2, quests, 'elang');
eq('boss already beaten: job ready at once', isReady(s2, quests, 'elang'), true);
eq('rune job needs the right rune', record(s2, quests, 'rune', 'frost').length, 0);
eq('wind rune counts for the owls', record(s2, quests, 'rune', 'wind')[0].clan, 'celepuk');

// every song: all tracks loop with the same length, and only known instruments
for (const [name, song] of Object.entries(SONGS)) {
  const lens = trackLengths(song);
  eq(`song ${name}: tracks have equal length`, lens.every((l) => l === lens[0]), true);
  eq(`song ${name}: known instruments`, song.tracks.every((t) => ['bell', 'pluck', 'flute', 'bass'].includes(t.inst)), true);
}

if (fails) { console.error(`✗ ${fails}/${count} logic tests failed`); process.exit(1); }
console.log(`✓ ${count} logic tests passed`);
