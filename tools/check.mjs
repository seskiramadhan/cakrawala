#!/usr/bin/env node
// Data checker: run before every push.  node tools/check.mjs
// - lang/en.json and lang/id.json have the same keys, no empty text
// - every text key used in data files exists
// - island maps only use known enemy types; enemies only use known runes
// - files the game loads exist

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

// 1. languages
const langs = { en: read('lang/en.json'), id: read('lang/id.json') };
const keys = Object.fromEntries(Object.entries(langs).map(([k, v]) => [k, new Set(Object.keys(v))]));
for (const [a, b] of [['en', 'id'], ['id', 'en']]) {
  for (const k of keys[a]) if (!keys[b].has(k)) errors.push(`lang/${b}.json is missing "${k}"`);
}
for (const [code, table] of Object.entries(langs)) {
  for (const [k, v] of Object.entries(table)) if (typeof v !== 'string' || !v.trim()) errors.push(`lang/${code}.json "${k}" is empty`);
}
const hasText = (k) => keys.en.has(k);

// 2. enemies
const enemies = read('data/enemies.json');
const runes = existsSync(join(root, 'data/runes.json')) ? read('data/runes.json') : {};
for (const [id, e] of Object.entries(enemies)) {
  if (!hasText(e.name)) errors.push(`enemy "${id}": text key "${e.name}" not in lang files`);
  for (const f of ['hp', 'speed', 'patrol', 'knockback', 'respawnMs']) {
    if (typeof e[f] !== 'number' || e[f] < 0) errors.push(`enemy "${id}": "${f}" must be a number >= 0`);
  }
  if (e.rune != null && !runes[e.rune]) errors.push(`enemy "${id}": unknown rune "${e.rune}"`);
}

// 3. islands (an island may be split into areas joined by cloud doors)
for (const file of readdirSync(join(root, 'data/islands')).filter((f) => f.endsWith('.json'))) {
  const isl = read(`data/islands/${file}`);
  const where = `data/islands/${file}`;
  if (!hasText(isl.name)) errors.push(`${where}: text key "${isl.name}" not in lang files`);
  if (!existsSync(join(root, `assets/backgrounds/${isl.background}.svg`))) errors.push(`${where}: background "${isl.background}" not found`);
  const areas = isl.areas ? Object.entries(isl.areas) : [['(whole island)', isl]];
  if (isl.areas && !isl.areas[isl.firstArea]) errors.push(`${where}: firstArea "${isl.firstArea}" missing`);
  for (const [id, a] of areas) {
    const at = `${where} › ${id}`;
    const W = a.width, G = a.groundY ?? isl.groundY;
    if (!W) { errors.push(`${at}: no width`); continue; }
    for (const e of a.enemies || []) {
      if (!enemies[e.type]) errors.push(`${at}: unknown enemy type "${e.type}"`);
      if (e.x < 0 || e.x > W) errors.push(`${at}: enemy at x=${e.x} is outside`);
    }
    for (const p of a.platforms || []) {
      if (p.x < 0 || p.x + p.w > W || p.y > G) errors.push(`${at}: platform at x=${p.x} is outside`);
    }
    for (const b of a.blooms || []) if (!runes[b.rune]) errors.push(`${at}: bloom with unknown rune "${b.rune}"`);
    // enemies and blooms must stand on floor (not over a hole)
    const segs = a.ground || [[0, W]];
    const onFloor = (x) => segs.some(([l, r]) => x >= l && x <= r);
    for (const e of a.enemies || []) if (e.y > G - 100 && !onFloor(e.x)) errors.push(`${at}: enemy at x=${e.x} stands over a hole`);
    for (const b of a.blooms || []) if (!onFloor(b.x)) errors.push(`${at}: bloom at x=${b.x} stands over a hole`);
    // doors lead to real areas and arrive at a matching door there
    for (const e of a.exits || []) {
      if (e.toArea) {
        const t = isl.areas && isl.areas[e.toArea];
        if (!t) errors.push(`${at}: door "${e.id}" goes to unknown area "${e.toArea}"`);
        else if (!(t.exits || []).some((x) => x.id === e.toEntry)) errors.push(`${at}: door "${e.id}" arrives at unknown door "${e.toEntry}" in ${e.toArea}`);
      }
    }
    for (const s of a.signs || []) for (const k of s.talk) if (!hasText(k)) errors.push(`${at}: sign text "${k}" not in lang files`);
    if (a.areaName && !hasText(a.areaName)) errors.push(`${at}: area name "${a.areaName}" not in lang files`);
  }
}

// 3b. village + every text key used anywhere in data, and exits lead to known places
const SCENES = new Set(['Village', 'Island']);
// exits may also sit inside areas
const allExits = (d) => [...(d.exits || []), ...Object.values(d.areas || {}).flatMap((a) => a.exits || [])];
const dataFiles = ['data/map.json', 'data/village.json', ...readdirSync(join(root, 'data/islands')).map((f) => `data/islands/${f}`), 'data/enemies.json'];
for (const f of dataFiles) {
  const scan = (v) => {
    if (typeof v === 'string' && /^[a-z]+(\.[A-Za-z0-9]+)+$/.test(v) && !hasText(v)) errors.push(`${f}: text key "${v}" not in lang files`);
    else if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === 'object') Object.values(v).forEach(scan);
  };
  const d = read(f);
  scan(d);
  for (const e of allExits(d)) {
    if (e.toArea) continue;
    if (!SCENES.has(e.to)) errors.push(`${f}: exit "${e.id}" goes to unknown place "${e.to}"`);
    if (d.width && (e.x < 0 || e.x > d.width)) errors.push(`${f}: exit "${e.id}" is outside the map`);
  }
}
{
  const v = read('data/village.json');
  if (!existsSync(join(root, `assets/backgrounds/${v.background}.svg`))) errors.push(`data/village.json: background "${v.background}" not found`);
  const buildIds = new Set(['nest', 'questBoard', 'runeShrine', 'shop', 'healer', 'arena']);
  for (const b of v.buildings) {
    if (!buildIds.has(b.id)) errors.push(`data/village.json: unknown building "${b.id}"`);
    if (b.clan && !['celepuk', 'elang', 'murai', 'bangau'].includes(b.clan)) errors.push(`data/village.json: unknown clan "${b.clan}"`);
    if (b.clan && !b.plotTalk) errors.push(`data/village.json: building "${b.id}" needs plotTalk`);
  }
}

// 3c. sky map: links point to real islands, open islands have a scene and place
{
  const m = read('data/map.json');
  const ids = new Set(m.nodes.map((n) => n.id));
  const icons = new Set(['village', 'castle', 'library', 'market', 'lotus', 'peak', 'storm']);
  for (const n of m.nodes) {
    for (const l of n.links) if (!ids.has(l)) errors.push(`data/map.json: "${n.id}" links to unknown island "${l}"`);
    if (!icons.has(n.icon)) errors.push(`data/map.json: "${n.id}" has unknown icon "${n.icon}"`);
    if (n.scene && !SCENES.has(n.scene)) errors.push(`data/map.json: "${n.id}" goes to unknown place "${n.scene}"`);
    if (n.x < 0 || n.x > 1 || n.y < 0 || n.y > 1) errors.push(`data/map.json: "${n.id}" position must be between 0 and 1`);
  }
  for (const f of ['data/village.json', ...readdirSync(join(root, 'data/islands')).map((x) => `data/islands/${x}`)]) {
    const d = read(f);
    const hasPerch = d.perch || Object.values(d.areas || {}).some((a) => a.perch);
    if (hasPerch && !ids.has(d.mapId)) errors.push(`${f}: has a perch but mapId "${d.mapId}" is not on the map`);
  }
}

// 3e. clan jobs: known clans, buildings, targets and texts
{
  const q = read('data/quests.json');
  const bosses = read('data/bosses.json');
  const buildIds = new Set(['runeShrine', 'shop', 'healer', 'arena']);
  for (const [clan, c] of Object.entries(q)) {
    if (!['celepuk', 'elang', 'murai', 'bangau'].includes(clan)) errors.push(`data/quests.json: unknown clan "${clan}"`);
    if (!buildIds.has(c.building)) errors.push(`data/quests.json: ${clan} builds unknown "${c.building}"`);
    for (const j of c.jobs) {
      if (j.type === 'defeat' && !enemies[j.target]) errors.push(`data/quests.json: ${j.id} unknown enemy "${j.target}"`);
      if (j.type === 'rune' && !runes[j.target]) errors.push(`data/quests.json: ${j.id} unknown rune "${j.target}"`);
      if (j.type === 'boss' && !bosses[j.target]) errors.push(`data/quests.json: ${j.id} unknown boss "${j.target}"`);
      for (const k of [`quest.${j.id}.task`, `quest.${j.id}.ask`]) if (!hasText(k)) errors.push(`data/quests.json: missing text "${k}"`);
    }
    for (const k of [`clan.${clan}`, `npc.${clan}.built`, `building.name.${c.building}`]) if (!hasText(k)) errors.push(`data/quests.json: missing text "${k}"`);
  }
}

// 3d. every place's music exists
{
  const { SONGS } = await import('../src/core/songs.js');
  for (const f of ['data/village.json', ...readdirSync(join(root, 'data/islands')).map((x) => `data/islands/${x}`)]) {
    const d = read(f);
    if (d.music && !SONGS[d.music]) errors.push(`${f}: unknown music "${d.music}"`);
  }
}

// 4. files the game needs
for (const f of ['index.html', 'manifest.webmanifest', 'lib/phaser.min.js', 'assets/sprites/garuda-base.png']) {
  if (!existsSync(join(root, f))) errors.push(`missing file: ${f}`);
}

// 5. no hard-coded text: setText / add.text must not get a plain string literal with letters
const srcFiles = [];
const walk = (d) => readdirSync(join(root, d), { withFileTypes: true }).forEach((x) => {
  const p = `${d}/${x.name}`;
  if (x.isDirectory()) walk(p); else if (p.endsWith('.js')) srcFiles.push(p);
});
walk('src');
for (const f of srcFiles) {
  const code = readFileSync(join(root, f), 'utf8');
  const re = /(setText|add\.text\([^,]+,[^,]+),\s*'([^']*[A-Za-z][^']*)'/g;
  let m;
  while ((m = re.exec(code))) errors.push(`${f}: hard-coded text '${m[2]}' (use t('key'))`);
  // any full text key written in the code ('board.title', 'npc.elang.name' …) must exist
  for (const k of code.matchAll(/'((?:board|quest|npc|toast|map|rune|building|clan|boss|title|pause|rotate|update|island|village|enemy|perch|controls|talk)\.[A-Za-z0-9.]+)'/g)) {
    if (!hasText(k[1])) errors.push(`${f}: text key "${k[1]}" not in lang files`);
  }
  for (const k of code.matchAll(/\bt\('([^']+)'\)/g)) {
    if (!hasText(k[1])) errors.push(`${f}: text key "${k[1]}" not in lang files`);
  }
}

// 6. version stamp is current (run node tools/stamp.mjs)
{
  const { computeVersion } = await import('./stamp.mjs');
  const want = computeVersion();
  let have = null;
  try { have = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8')).version; } catch (e) { /* missing */ }
  const code = existsSync(join(root, 'src/version.js')) ? readFileSync(join(root, 'src/version.js'), 'utf8') : '';
  if (have !== want || !code.includes(`'${want}'`)) errors.push('version stamp is out of date: run node tools/stamp.mjs');
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):`);
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log(`✓ data check passed (${keys.en.size} text keys, ${Object.keys(enemies).length} enemy types, ${srcFiles.length} source files)`);
