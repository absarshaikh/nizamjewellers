/**
 * Print handout HTML → PDF (layman guides).
 * Run: npm run docs:handout-pdf
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const TARGETS = [
  { html: 'phase1-handout.html', pdf: 'Nizam-Jewellers-Phase-1.pdf' },
  { html: 'phase2-handout.html', pdf: 'Nizam-Jewellers-Phase-2.pdf' },
  { html: 'website-handout.html', pdf: 'Nizam-Jewellers-Website-Guide.pdf' },
];

async function printPdf(page, htmlFile, pdfFile) {
  const htmlPath = path.join(root, 'docs', htmlFile);
  const pdfPath = path.join(root, 'docs', pdfFile);
  if (!fs.existsSync(htmlPath)) {
    console.warn(`Skip (missing): docs/${htmlFile}`);
    return;
  }
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '14mm', right: '14mm', bottom: '16mm', left: '14mm' },
  });
  const stat = fs.statSync(pdfPath);
  console.log(`Wrote docs/${pdfFile} (${(stat.size / 1024).toFixed(1)} KB)`);
}

async function main() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const { html, pdf } of TARGETS) {
    await printPdf(page, html, pdf);
  }
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});