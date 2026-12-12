/**
 * Compare FAQ questions on nizamjewellers.in (index.html) vs Angular faq.component.ts
 *
 *   node scripts/compare-faqs.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const sourceArg = process.argv.find((a) => a.startsWith('--source='));
const websiteRoot = sourceArg
  ? sourceArg.slice('--source='.length)
  : path.join(
      process.env.USERPROFILE ?? '',
      'Downloads',
      'nizam-jewellers-website',
      'nizam-jewellers-website',
    );

const faqTs = path.join(root, 'src/app/faq/faq.component.ts');
const indexHtml = path.join(websiteRoot, 'index.html');

function normalizeQuestion(q) {
  return q
    .toLowerCase()
    .replace(/[?'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCustomerFaqs(html) {
  const items = [];
  const re =
    /<details><summary>([^<]+)<\/summary><p>([\s\S]*?)<\/p><\/details>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    let answer = m[2]
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    items.push({ question: m[1].trim(), answer });
  }
  return items;
}

function parseAngularFaqs(ts) {
  const items = [];
  const block = ts.match(/faqs:\s*FaqItem\[\]\s*=\s*\[([\s\S]*?)\];\s*\n\s*get filteredFaqs/);
  if (!block) throw new Error('Could not parse faqs array in faq.component.ts');
  const re =
    /question:\s*'((?:\\'|[^'])*)'[\s\S]*?answer:\s*'((?:\\'|[^'])*)'|answer:\s*\n\s*'((?:\\'|[^'])*)'/g;
  const chunk = block[1];
  const entryRe =
    /\{\s*category:\s*'[^']*',\s*question:\s*'((?:\\'|[^'])*)'[\s\S]*?answer:\s*(?:'((?:\\'|[^'])*)'|([^}]+?))\s*,?\s*\}/g;
  let e;
  while ((e = entryRe.exec(chunk)) !== null) {
    const question = e[1].replace(/\\'/g, "'");
    let answer = (e[2] ?? e[3] ?? '').replace(/\\'/g, "'").trim();
    if (answer.endsWith(',')) answer = answer.slice(0, -1).trim();
    answer = answer.replace(/^'|'$/g, '');
    items.push({ question, answer });
  }
  return items;
}

function similarQuestion(a, b) {
  const na = normalizeQuestion(a);
  const nb = normalizeQuestion(b);
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  const words = (s) => new Set(s.split(' ').filter((w) => w.length > 3));
  const wa = words(na);
  const wb = words(nb);
  let overlap = 0;
  for (const w of wa) if (wb.has(w)) overlap++;
  return overlap >= Math.min(4, Math.min(wa.size, wb.size) * 0.6);
}

function findMatch(q, list, used) {
  for (let i = 0; i < list.length; i++) {
    if (used.has(i)) continue;
    if (similarQuestion(q, list[i].question)) return i;
  }
  return -1;
}

function main() {
  const html = fs.readFileSync(indexHtml, 'utf8');
  const ts = fs.readFileSync(faqTs, 'utf8');
  const customer = parseCustomerFaqs(html);
  const angular = parseAngularFaqs(ts);

  console.log(`Customer (.in) FAQs: ${customer.length}`);
  console.log(`Angular (/faq) FAQs:  ${angular.length}\n`);

  const usedAngular = new Set();
  const onlyCustomer = [];
  const onlyAngular = [...angular];
  const pairs = [];

  for (const c of customer) {
    const idx = findMatch(c.question, angular, usedAngular);
    if (idx >= 0) {
      usedAngular.add(idx);
      onlyAngular.splice(
        onlyAngular.findIndex((a) => a.question === angular[idx].question),
        1,
      );
      const a = angular[idx];
      const answerMatch =
        normalizeQuestion(c.answer) === normalizeQuestion(a.answer) ||
        c.answer.length > 50 &&
          a.answer.length > 50 &&
          normalizeQuestion(c.answer).slice(0, 80) ===
            normalizeQuestion(a.answer).slice(0, 80);
      pairs.push({
        question: c.question,
        answerMatch,
        customerLen: c.answer.length,
        angularLen: a.answer.length,
      });
    } else {
      onlyCustomer.push(c);
    }
  }

  console.log(`Matched question pairs: ${pairs.length}`);
  const answerDrift = pairs.filter((p) => !p.answerMatch);
  console.log(`  with differing answers: ${answerDrift.length}\n`);

  if (onlyCustomer.length) {
    console.log('Only on nizamjewellers.in (missing from Angular /faq):');
    for (const x of onlyCustomer) {
      console.log(`  • ${x.question}`);
    }
    console.log('');
  }

  if (onlyAngular.length) {
    console.log('Only on Angular /faq (not on .in FAQ section):');
    for (const x of onlyAngular) {
      console.log(`  • ${x.question}`);
    }
    console.log('');
  }

  if (answerDrift.length) {
    console.log('Same topic, different answer text (sample):');
    for (const p of answerDrift.slice(0, 8)) {
      console.log(`  • ${p.question} (customer ${p.customerLen} chars vs angular ${p.angularLen} chars)`);
    }
    console.log('');
  }

  const mergedTopics = [
    [
      'Can I choose the diamond size and shape?',
      'Can I choose the diamond size?',
      'Can I choose a different diamond shape?',
    ],
  ];
  for (const group of mergedTopics) {
    const onIn = customer.find((c) => c.question === group[0]);
    const onAng = group.slice(1).filter((q) => angular.some((a) => a.question === q));
    if (onIn && onAng.length) {
      console.log(`Note: .in merges "${group[0]}"; Angular has separate: ${onAng.join(' + ')}`);
    }
  }
}

main();