/**
 * Summarise docs/typography-audit.json (from audit-typography.mjs) into style findings.
 * Run: node scripts/summarize-typography.mjs
 */
import fs from 'fs';

const report = JSON.parse(fs.readFileSync('docs/typography-audit.json', 'utf8'));
const all = [];
for (const [key, { rows }] of Object.entries(report)) {
  if (!key.startsWith('desktop')) continue;
  const page = key.split(' ')[1];
  for (const r of rows) all.push({ ...r, page });
}

const uniq = new Map();
for (const r of all) {
  const k = `${r.sel}|${r.size}|${r.weight}|${r.family}|${r.color}`;
  if (!uniq.has(k)) uniq.set(k, { ...r, pages: new Set() });
  uniq.get(k).pages.add(r.page);
}
const styles = [...uniq.values()];

function tally(fn) {
  const m = {};
  for (const r of all) {
    const k = fn(r);
    m[k] = (m[k] ?? 0) + 1;
  }
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

console.log('== Font families (text nodes)');
for (const [k, n] of tally((r) => r.family)) console.log(`  ${n}\t${k}`);

console.log('\n== Family × weight');
for (const [k, n] of tally((r) => `${r.family} ${r.weight}`)) console.log(`  ${n}\t${k}`);

console.log('\n== Uppercase usage: tracking × size');
for (const [k, n] of tally((r) => (r.transform === 'uppercase' ? `${r.size}px tracking ${r.tracking}em` : 'none')).filter(([k]) => k !== 'none'))
  console.log(`  ${n}\t${k}`);

console.log('\n== Distinct text colours');
for (const [k, n] of tally((r) => r.color).slice(0, 20)) console.log(`  ${n}\t${k}`);

console.log('\n== Low contrast (< 4.5 for text under 18px, < 3 for larger)');
const low = styles
  .filter((r) => r.contrast != null && (r.size < 18 ? r.contrast < 4.5 : r.contrast < 3))
  .sort((a, b) => a.contrast - b.contrast);
for (const r of low.slice(0, 30))
  console.log(`  ${r.contrast}\t${r.size}px ${r.weight}\t${r.sel}\t"${r.text.slice(0, 30)}"\t${r.color}\t[${[...r.pages].join(',')}]`);
console.log(`  (${low.length} distinct low-contrast styles)`);

console.log('\n== Italic text');
for (const r of styles.filter((r) => r.italic).slice(0, 10)) console.log(`  ${r.sel} "${r.text.slice(0, 30)}"`);

console.log('\n== Script font (Motterdam) usage');
for (const r of styles.filter((r) => /motterdam/i.test(r.family))) console.log(`  ${r.size}px\t${r.sel}\t"${r.text.slice(0, 30)}"\t[${[...r.pages].join(',')}]`);

console.log('\n== Serif usage');
for (const r of styles.filter((r) => /playfair/i.test(r.family)).slice(0, 25))
  console.log(`  ${r.size}px ${r.weight}\t${r.sel}\t"${r.text.slice(0, 30)}"\t[${[...r.pages].join(',')}]`);

console.log('\n== Bold (>=700) sans text');
for (const r of styles.filter((r) => /inter|system/i.test(r.family) && +r.weight >= 700).slice(0, 15))
  console.log(`  ${r.size}px ${r.weight}\t${r.sel}\t"${r.text.slice(0, 30)}"`);
