/**
 * Regenerate src/sitemap.xml from catalog + static routes.
 * Usage: node scripts/generate-sitemap.mjs
 * Optional: SITE_URL=https://yourdomain.com node scripts/generate-sitemap.mjs
 */
import fs from 'fs';
import path from 'path';

const root = path.resolve(import.meta.dirname, '..');
const catalogPath = path.join(root, 'src/assets/catalog/products.json');
const outPath = path.join(root, 'src/sitemap.xml');

const SITE_URL = (process.env.SITE_URL ?? 'https://nizamjewellers.vercel.app').replace(
  /\/$/,
  '',
);

const staticPaths = [
  { path: '', priority: '1.0', changefreq: 'weekly' },
  { path: 'products', priority: '0.9', changefreq: 'weekly' },
  { path: 'custom-design', priority: '0.8', changefreq: 'monthly' },
  { path: 'try-diamond', priority: '0.7', changefreq: 'monthly' },
  { path: 'about', priority: '0.7', changefreq: 'monthly' },
  { path: 'contact', priority: '0.8', changefreq: 'monthly' },
  { path: 'faq', priority: '0.6', changefreq: 'monthly' },
];

const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const productIds = [...new Set(catalog.products.map((p) => p.id))].sort();

function urlEntry(loc, priority, changefreq) {
  return `  <url><loc>${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
}

const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...staticPaths.map((r) =>
    urlEntry(
      r.path ? `${SITE_URL}/${r.path}` : `${SITE_URL}/`,
      r.priority,
      r.changefreq,
    ),
  ),
  ...productIds.map((id) =>
    urlEntry(`${SITE_URL}/product/${id}`, '0.8', 'monthly'),
  ),
  '</urlset>',
  '',
];

fs.writeFileSync(`${outPath}.new`, lines.join('\n'));
fs.renameSync(`${outPath}.new`, outPath);
console.log(`Wrote ${productIds.length} products + ${staticPaths.length} static URLs to sitemap.xml`);