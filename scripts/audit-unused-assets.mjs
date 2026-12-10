/**
 * Report asset files not referenced by source code or products.json.
 * Run: node scripts/audit-unused-assets.mjs [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const codeFiles = walk(src).filter((f) => /\.(ts|html|scss|css|json)$/.test(f) && !f.includes(`${path.sep}assets${path.sep}catalog${path.sep}images`));
let haystack = codeFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
haystack += fs.readFileSync(path.join(root, 'tailwind.config.js'), 'utf8');

const assetFiles = walk(path.join(src, 'assets')).filter((f) => !f.endsWith('.json') && !f.endsWith('.md'));
const unused = [];
let unusedBytes = 0;
for (const f of assetFiles) {
  const rel = path.relative(src, f).split(path.sep).join('/');
  const name = path.basename(f);
  if (haystack.includes(rel) || haystack.includes(name)) continue;
  const size = fs.statSync(f).size;
  unused.push({ rel, kb: Math.round(size / 1024) });
  unusedBytes += size;
}
unused.sort((a, b) => b.kb - a.kb);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(unused.map((u) => u.rel)));
} else {
  for (const u of unused) console.log(`${u.kb}KB\t${u.rel}`);
  console.log(`\n${unused.length} unreferenced files, ${(unusedBytes / 1048576).toFixed(1)} MB`);
}
