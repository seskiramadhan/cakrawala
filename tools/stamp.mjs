#!/usr/bin/env node
// Version stamp: run before every push.  node tools/stamp.mjs
// Writes version.json (latest version + every file the game loads) and src/version.js
// (the version baked into the code). The game compares the two to offer "Update ready".
// The version is a hash of the game files, so it changes whenever any of them changes.

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['version.json', 'src/version.js']);

export function gameFiles() {
  const out = ['index.html', 'manifest.webmanifest'];
  const walk = (d) => {
    for (const name of readdirSync(join(root, d)).sort()) {
      const p = `${d}/${name}`;
      if (statSync(join(root, p)).isDirectory()) walk(p);
      else if (!SKIP.has(p) && !name.startsWith('.')) out.push(p);
    }
  };
  ['src', 'lang', 'data', 'assets', 'lib'].forEach(walk);
  return out;
}

export function computeVersion(files = gameFiles()) {
  const h = createHash('sha256');
  for (const f of files) { h.update(f); h.update(readFileSync(join(root, f))); }
  return h.digest('hex').slice(0, 10);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = gameFiles();
  const version = computeVersion(files);
  writeFileSync(join(root, 'version.json'), JSON.stringify({ version, files: [...files, 'src/version.js'] }, null, 1) + '\n');
  writeFileSync(join(root, 'src/version.js'), `// Made by tools/stamp.mjs — do not edit.\nexport const VERSION = '${version}';\n`);
  console.log(`✓ stamped version ${version} (${files.length} files)`);
}
