/**
 * Merge earring/pendant copy from Downloads docx into product-overrides.json
 * Run: node scripts/sync-jewelry-overrides-from-docx.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { inflateRawSync } from 'zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const overridesFile = path.join(root, 'src/assets/catalog/product-overrides.json');

const DOCX_FILES = [
  path.join(process.env.USERPROFILE ?? '', 'Downloads', 'EARRINGS', 'EARRINGS', 'EARRINGS.docx'),
  path.join(process.env.USERPROFILE ?? '', 'Downloads', 'PENDANT', 'PENDANT', 'PENDANT.docx'),
];

const MANUAL_SKU_BY_TITLE = {
  'Falak Hoops': 'nne108',
  'Shahi Jhoomar Pendant': 'nnp175',
  'Gardish-e-Falak Pendant': 'nnp135',
};

function docxParagraphs(filePath) {
  const buf = fs.readFileSync(filePath);
  const entries = new Map();
  let offset = 0;
  while (offset < buf.length - 4) {
    if (buf.readUInt32LE(offset) !== 0x04034b50) {
      offset++;
      continue;
    }
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
    const dataStart = nameStart + nameLen + extraLen;
    const data = buf.subarray(dataStart, dataStart + compSize);
    if (compMethod === 0) entries.set(name, data);
    else if (compMethod === 8) entries.set(name, inflateRawSync(data));
    offset = dataStart + compSize;
  }
  const xml = entries.get('word/document.xml')?.toString('utf8') ?? '';
  return xml
    .split(/<\/w:p>/)
    .map((c) =>
      c
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .trim(),
    )
    .filter(Boolean);
}

function formatDesc(block) {
  const idx = block.findIndex((l) => /^Product details/i.test(l));
  const lead = idx >= 0 ? block.slice(0, idx) : block;
  const specs = idx >= 0 ? block.slice(idx + 1) : [];
  const story = lead.slice(1).join(' ').trim();
  const specLines = specs
    .filter((l) => !/^Short tagline/i.test(l) && !/^Product details/i.test(l))
    .map((l) => l.replace(/\.$/, '').trim());
  const parts = [];
  if (specLines.length) parts.push(specLines.join('\n'));
  if (story) parts.push('', story);
  return parts.join('\n').trim();
}

function parseProducts(paragraphs) {
  const out = [];
  let i = 0;

  const isNewTitle = (line) => {
    if (/^.+\([A-Z]{2,4}\d+\)\s*$/.test(line)) return true;
    return Boolean(MANUAL_SKU_BY_TITLE[line]);
  };

  while (i < paragraphs.length) {
    const line = paragraphs[i];
    const titled = line.match(/^(.+?)\(([A-Z]{2,4}\d+)\)\s*$/);
    let id;
    let name;
    if (titled) {
      name = titled[1].trim();
      id = titled[2].toLowerCase();
      i++;
    } else if (MANUAL_SKU_BY_TITLE[line]) {
      name = line.trim();
      id = MANUAL_SKU_BY_TITLE[line];
      i++;
    } else {
      i++;
      continue;
    }

    const block = [];
    while (i < paragraphs.length && !isNewTitle(paragraphs[i])) {
      block.push(paragraphs[i]);
      i++;
    }

    out.push({
      id,
      name,
      tag: id.toUpperCase(),
      desc: formatDesc(block),
    });
  }
  return out;
}

const existing = fs.existsSync(overridesFile)
  ? JSON.parse(fs.readFileSync(overridesFile, 'utf8'))
  : {};

let added = 0;
for (const docx of DOCX_FILES) {
  if (!fs.existsSync(docx)) {
    console.warn('Missing', docx);
    continue;
  }
  const products = parseProducts(docxParagraphs(docx));
  for (const p of products) {
    existing[p.id] = { ...existing[p.id], name: p.name, tag: p.tag, desc: p.desc };
    added++;
    console.log('OK', p.id, p.name);
  }
}

fs.writeFileSync(overridesFile, JSON.stringify(existing, null, 2) + '\n', 'utf8');
console.log(`\nUpdated ${added} products in product-overrides.json`);