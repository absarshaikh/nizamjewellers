/**
 * Measure rendered text sizes on key pages (desktop + mobile).
 * Needs the dev server running: npm start
 * Run: node scripts/audit-typography.mjs [--base=http://localhost:4200] [--out=docs/typography-audit.json]
 */
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:4200';
const out = process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? 'docs/typography-audit.json';

const PAGES = ['/', '/products', '/product/nar385', '/custom-design', '/try-diamond', '/faq', '/about', '/contact'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

function collect() {
  const rows = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    if (text.length < 2) continue;
    const el = node.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const size = parseFloat(cs.fontSize);
    const lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight);
    const sel =
      el.tagName.toLowerCase() +
      (el.className && typeof el.className === 'string'
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '');
    // Effective background: walk up until a non-transparent colour (ignores images/gradients).
    let bg = null;
    for (let n = el; n; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const p = m[1].split(',').map(Number);
        if (p.length < 4 || p[3] > 0.6) {
          bg = p.slice(0, 3);
          break;
        }
      }
      if (getComputedStyle(n).backgroundImage !== 'none') break;
    }
    const fg = cs.color.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map(Number) ?? [0, 0, 0, 1];
    const lum = ([r, g, b]) => {
      const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    let contrast = null;
    if (bg) {
      const a = fg[3] ?? 1;
      const mixed = [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a));
      const [l1, l2] = [lum(mixed), lum(bg)].sort((x, y) => y - x);
      contrast = +((l1 + 0.05) / (l2 + 0.05)).toFixed(2);
    }
    rows.push({
      tag: el.tagName.toLowerCase(),
      sel,
      text: text.slice(0, 50),
      size,
      lineHeight: lh ? +(lh / size).toFixed(2) : null,
      weight: cs.fontWeight,
      family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      tracking: cs.letterSpacing === 'normal' ? 0 : +(parseFloat(cs.letterSpacing) / size).toFixed(3),
      transform: cs.textTransform,
      italic: cs.fontStyle === 'italic',
      color: cs.color,
      contrast,
      inFooter: !!el.closest('footer, .footer'),
    });
  }
  const headings = [...document.querySelectorAll('h1,h2,h3,h4')]
    .filter((h) => h.getBoundingClientRect().height > 0)
    .map((h) => ({ tag: h.tagName.toLowerCase(), size: parseFloat(getComputedStyle(h).fontSize), text: h.textContent.trim().slice(0, 40) }));
  return { rows, headings };
}

const browser = await chromium.launch();
const report = {};
for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  for (const route of PAGES) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    report[`${vp.name} ${route}`] = await page.evaluate(collect);
  }
  await page.close();
}
await browser.close();

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));

for (const [key, { rows, headings }] of Object.entries(report)) {
  const sizes = {};
  for (const r of rows) sizes[r.size] = (sizes[r.size] ?? 0) + 1;
  const tiny = rows.filter((r) => r.size < 12);
  const tightBody = rows.filter((r) => r.size <= 16 && r.lineHeight && r.lineHeight < 1.3 && r.text.length > 60);
  console.log(`\n## ${key}`);
  console.log('  sizes(px):', Object.entries(sizes).sort((a, b) => +a[0] - +b[0]).map(([s, n]) => `${s}×${n}`).join('  '));
  console.log('  headings :', headings.map((h) => `${h.tag}=${h.size}`).join(' '));
  if (tiny.length) console.log('  <12px    :', [...new Set(tiny.map((t) => `${t.sel} ${t.size}px "${t.text.slice(0, 24)}"`))].slice(0, 8).join(' | '));
  if (tightBody.length) console.log('  tight lh :', tightBody.slice(0, 3).map((t) => `${t.sel} ${t.size}/${t.lineHeight}`).join(' | '));
}
console.log(`\nFull data: ${out}`);
