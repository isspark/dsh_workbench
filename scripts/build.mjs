#!/usr/bin/env node
// Assembles the two distributable bundles from the split sources.
//
//   src/client/*.js  ->  client.js   (browser half, __ModuleLoader__ factory)
//   src/host/*.js    ->  index.js    (host half, ESM)
//
// Fragments are concatenated in filename order. They are plain slices of the
// shipped file (not standalone modules), so a fragment on its own may start or
// end mid-expression — only the assembled file has to parse. That keeps the
// build a pure byte-preserving reassembly: no rewrites, no runtime wrappers.
//
// Usage:
//   node scripts/build.mjs           write client.js / index.js
//   node scripts/build.mjs --check   fail if the files on disk are stale
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = [
  { name: 'client', dir: path.join(root, 'src', 'client'), out: path.join(root, 'client.js') },
  { name: 'host', dir: path.join(root, 'src', 'host'), out: path.join(root, 'index.js') },
];
const checkOnly = process.argv.includes('--check');

// DSH loads this plugin by reading package.json. A stray UTF-8 BOM (Windows
// editors and `Set-Content -Encoding utf8` add one silently) makes the file
// unparseable, and the profile drops the whole bundle back to the stock shell
// with no visible error — it cost a full restart once, so fail loudly here.
const manifestPath = path.join(root, 'package.json');
const manifest = fs.readFileSync(manifestPath);
if (manifest[0] === 0xef && manifest[1] === 0xbb && manifest[2] === 0xbf) {
  console.error('package.json starts with a UTF-8 BOM — DSH cannot parse the plugin manifest; rewrite it without a BOM.');
  process.exit(1);
}
try {
  JSON.parse(manifest.toString('utf8'));
} catch (error) {
  console.error(`package.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

function assemble(dir) {
  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.js')).sort();
  if (files.length === 0) throw new Error(`no fragments in ${dir}`);
  return {
    files,
    text: files.map((file) => fs.readFileSync(path.join(dir, file), 'utf8')).join(''),
  };
}

let failed = false;
for (const target of targets) {
  const { files, text } = assemble(target.dir);
  const current = fs.existsSync(target.out) ? fs.readFileSync(target.out, 'utf8') : null;
  const fresh = text !== current;
  if (checkOnly) {
    if (fresh) {
      console.error(`stale: ${path.basename(target.out)} (run node scripts/build.mjs)`);
      failed = true;
      continue;
    }
  } else if (fresh) {
    fs.writeFileSync(target.out, text, 'utf8');
  }
  const parsed = spawnSync(process.execPath, ['--check', target.out], { encoding: 'utf8' });
  if (parsed.status !== 0) {
    console.error(`syntax error in ${path.basename(target.out)}:\n${parsed.stderr}`);
    failed = true;
  }
  const bytes = Buffer.byteLength(text);
  const sha = createHash('sha256').update(text).digest('hex').slice(0, 16);
  const verb = checkOnly ? (fresh ? 'stale' : 'ok') : fresh ? 'written' : 'unchanged';
  console.log(`${verb.padEnd(9)} ${path.basename(target.out).padEnd(10)} ${String(files.length).padStart(2)} fragments  ${String(bytes).padStart(7)} B  sha ${sha}`);
}
process.exit(failed ? 1 : 0);
