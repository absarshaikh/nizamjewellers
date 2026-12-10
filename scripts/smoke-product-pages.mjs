/**
 * Visit every /product/:id page and verify hero image loads.
 *
 * Prereq: app served at BASE_URL (default http://127.0.0.1:4200)
 *   npm start
 *   node scripts/smoke-product-pages.mjs
 *
 * Options:
 *   --base=http://127.0.0.1:4200
 *   --out=docs/product-smoke-report.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const productsFile = path.join(root, 'src/assets/catalog/products.json');

const baseArg = process.argv.find((a) => a.startsWith('--base='));
const outArg = process.argv.find((a) => a.startsWith('--out='));
const BASE = baseArg?.slice('--base='.length) ?? 'http://127.0.0.1:4200';
const OUT = outArg
  ? path.resolve(root, outArg.slice('--out='.length))
  : path.join(root, 'docs/product-smoke-report.json');

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const ids = catalog.products.map((p) => p.id);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

const failures = [];
const passes = [];

for (const id of ids) {
  const url = `${BASE}/product/${encodeURIComponent(id)}`;
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res || !res.ok()) {
      failures.push({ id, url, reason: `HTTP ${res?.status() ?? 'no response'}` });
      continue;
    }

    await page.waitForSelector('.carousel-img', { timeout: 15_000 });
    const imgOk = await page.$eval('.carousel-img', (img) => {
      const el = img;
      return el.complete && el.naturalWidth > 0 && !String(el.src).endsWith('/');
    });

    const title = await page.locator('.detail-breadcrumb span').last().textContent();
    const nameMismatch = title && !title.includes(id) && title.trim().length < 2;

    if (!imgOk) {
      failures.push({ id, url, reason: 'carousel image failed to load' });
    } else if (nameMismatch) {
      failures.push({ id, url, reason: `breadcrumb empty or odd: "${title?.trim()}"` });
    } else {
      passes.push({ id, url, title: title?.trim() });
    }

    if (consoleErrors.length) {
      const last = failures.find((f) => f.id === id);
      const entry = { consoleErrors: consoleErrors.slice(0, 5) };
      if (last) Object.assign(last, entry);
      else if (imgOk) passes[passes.length - 1].consoleErrors = consoleErrors.slice(0, 3);
    }
  } catch (err) {
    failures.push({ id, url, reason: err.message });
  }

  page.removeAllListeners('console');
}

await browser.close();

const report = {
  at: new Date().toISOString(),
  base: BASE,
  total: ids.length,
  passed: passes.length,
  failed: failures.length,
  failures,
  passes: passes.map((p) => p.id),
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));

console.log(`Smoke: ${passes.length}/${ids.length} passed, ${failures.length} failed`);
if (failures.length) {
  for (const f of failures) console.log(`  FAIL ${f.id}: ${f.reason}`);
  process.exit(1);
}