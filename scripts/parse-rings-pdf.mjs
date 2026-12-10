/**
 * Extract ring name + specs + story from "Rings website descriptions.pdf"
 */

import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse/lib/pdf-parse.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const RINGS_PDF_CANDIDATES = [
  path.join(process.env.USERPROFILE ?? '', 'Downloads', 'RINGS (1)', 'RINGS', 'Rings website descriptions.pdf'),
  path.join(process.env.USERPROFILE ?? '', 'Downloads', 'RINGS', 'RINGS', 'Rings website descriptions.pdf'),
];

export function resolveRingsPdfPath() {
  return RINGS_PDF_CANDIDATES.find((p) => fs.existsSync(p));
}

function normalizePdfText(text) {
  return text
    .replace(/\u00b7/g, '·')
    .replace(/\d+ \/ 10/g, '')
    .replace(/CodeNameDetailsDescriptionPhotos in/g, '')
    .replace(/NAR369-\s*\n\s*P\s*\n/g, 'NAR369-PEAR ')
    .replace(/NAR369-\s*P\s*(?:EAR\s*)?/gi, 'NAR369-PEAR ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toProductId(code) {
  return code.toLowerCase();
}

function parseEntry(code, chunk) {
  const rest = chunk.slice(code.length).trim();
  const goldIdx = rest.search(/Gold weight:/i);
  if (goldIdx < 0) return null;

  const rawName = rest.slice(0, goldIdx).replace(/\s+Ring\b/i, ' Ring').trim();
  const name = rawName.replace(/\s+/g, ' ').replace(/- /g, '-').trim();

  const tail = rest.slice(goldIdx);
  const block = tail.match(
    /^(Gold weight:[\s\S]+?Total diamond weight:\s*[\d.]+\s*ct)\s*([\s\S]+?)(?:yellow,|white and)/i,
  );
  if (!block) return null;

  let specs = block[1].replace(/\s+/g, ' ').trim();
  if (!/^Metal:/i.test(specs)) {
    specs = `Metal: 14K gold\n${specs.replace(/;\s*/g, ';\n')}`;
  } else {
    specs = specs.replace(/;\s*/g, ';\n');
  }

  const story = block[2].replace(/\s+/g, ' ').trim();
  const desc = [specs, story ? '' : null, story].filter((x) => x !== null).join('\n').trim();

  return {
    id: toProductId(code),
    name,
    tag: code.toUpperCase(),
    desc,
  };
}

export function parseRingsPdfText(text) {
  const normalized = normalizePdfText(text);
  const tableStart = normalized.indexOf('The 43 rings');
  const body = tableStart >= 0 ? normalized.slice(tableStart) : normalized;
  const codeRe = /(NAR\d+(?:-PEAR)?|NNR\d+)/g;
  const hits = [...body.matchAll(codeRe)];
  const products = [];
  const seen = new Set();

  for (let i = 0; i < hits.length; i++) {
    const code = hits[i][1];
  const start = hits[i].index;
    const end = hits[i + 1]?.index ?? body.length;
    const chunk = body.slice(start, end);

    if (seen.has(code)) continue;
    if (!/Gold weight:/i.test(chunk)) continue;

    const entry = parseEntry(code, chunk);
    if (!entry?.name || !entry.desc) continue;
    seen.add(code);
    products.push(entry);
  }

  return products;
}

export async function loadRingsFromPdf(filePath = resolveRingsPdfPath()) {
  if (!filePath || !fs.existsSync(filePath)) return [];
  const data = await pdf(fs.readFileSync(filePath));
  return parseRingsPdfText(data.text);
}