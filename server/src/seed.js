import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { prisma } from './prisma.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

function braceletBangleFromCatalog() {
  const catalogPath = join(__dirname, '../../src/assets/catalog/products.json');
  const file = JSON.parse(readFileSync(catalogPath, 'utf8'));
  return file.products
    .filter((p) => p.categoryId === 'bracelet' || p.categoryId === 'bangle')
  .map((p) => ({
    id: p.id,
    categoryId: p.categoryId,
    name: p.name,
    desc: p.desc,
    image: p.image,
    tag: p.tag ?? null,
    gold: p.metals?.gold ?? null,
    wtgold: p.metals?.wtgold ?? null,
    rsgold: p.metals?.rsgold ?? null,
  }));
}

const CATEGORIES = [
  {
    id: 'ring',
    name: 'Ring',
    desc: '',
    image: 'assets/images/product/ring.jpg',
  },
  {
    id: 'bracelet',
    name: 'Bracelet',
    desc: 'Diamond bracelets in 14K gold — articulated brilliance from the Nizam workshop collection.',
    image: 'assets/catalog/images/bracelets/nnb35.jpg',
  },
  {
    id: 'pendent',
    name: 'Pendants',
    desc: '',
    image: 'assets/images/product/locket.jpg',
  },
  {
    id: 'bangle',
    name: 'Bangle',
    desc: 'Hinged kadas and bangles — channel-set stones, jaali galleries, and royal silhouettes.',
    image: 'assets/catalog/images/bangles/nnbk31.jpg',
  },
  {
    id: 'necklace',
    name: 'Necklace',
    desc: '',
    image: 'assets/images/product/chain.jpg',
  },
  {
    id: 'earring',
    name: 'Earring',
    desc: '',
    image: 'assets/images/product/earring.jpg',
  },
];

const PRODUCTS = [
  {
    id: 'ring-classic',
    categoryId: 'ring',
    name: 'Classic Solitaire Ring',
    desc: 'Timeless solitaire with brilliant centre stone.',
    image: 'assets/images/product/ring.jpg',
    tag: 'Bestseller',
    gold: 'assets/images/product/ring-gold.png',
    wtgold: 'assets/images/product/ring-wtgold.png',
    rsgold: 'assets/images/product/ring-rsgold.png',
  },
  {
    id: 'ring-halo',
    categoryId: 'ring',
    name: 'Halo Diamond Ring',
    desc: 'Micro-set halo for extra sparkle and presence.',
    image: 'assets/images/product/ring.jpg',
    gold: 'assets/images/product/ring-gold.png',
    wtgold: 'assets/images/product/ring-wtgold.png',
    rsgold: 'assets/images/product/ring-rsgold.png',
  },
  ...braceletBangleFromCatalog(),
  {
    id: 'pendent-heart',
    categoryId: 'pendent',
    name: 'Heart Pendant',
    desc: 'Personalised keepsake with a polished frame.',
    image: 'assets/images/product/locket.jpg',
    gold: 'assets/images/product/locket-gold.png',
    wtgold: 'assets/images/product/locket-wtgold.png',
    rsgold: 'assets/images/product/locket-rsgold.png',
  },
  {
    id: 'pendent-oval',
    categoryId: 'pendent',
    name: 'Oval Heritage Pendant',
    desc: 'Vintage-inspired silhouette with secure clasp.',
    image: 'assets/images/product/locket.jpg',
    gold: 'assets/images/product/locket-gold.png',
    wtgold: 'assets/images/product/locket-wtgold.png',
    rsgold: 'assets/images/product/locket-rsgold.png',
  },
  {
    id: 'necklace-minimal',
    categoryId: 'necklace',
    name: 'Minimal Link Necklace',
    desc: 'Lightweight necklace for daily wear or layering.',
    image: 'assets/images/product/chain.jpg',
    gold: 'assets/images/product/chain-gold.png',
    wtgold: 'assets/images/product/chain-wtgold.png',
    rsgold: 'assets/images/product/chain-rsgold.png',
  },
  {
    id: 'necklace-statement',
    categoryId: 'necklace',
    name: 'Statement Gold Necklace',
    desc: 'Heavier links with a confident, premium look.',
    image: 'assets/images/product/chain.jpg',
    gold: 'assets/images/product/chain-gold.png',
    wtgold: 'assets/images/product/chain-wtgold.png',
    rsgold: 'assets/images/product/chain-rsgold.png',
  },
  {
    id: 'earring-stud',
    categoryId: 'earring',
    name: 'Classic Diamond Studs',
    desc: 'Secure posts with brilliant-centre stones for everyday elegance.',
    image: 'assets/images/product/earring.jpg',
    tag: 'New',
    gold: 'assets/images/product/earring-gold.png',
    wtgold: 'assets/images/product/earring-wtgold.png',
    rsgold: 'assets/images/product/earring-rsgold.png',
  },
  {
    id: 'earring-drop',
    categoryId: 'earring',
    name: 'Gold Drop Earrings',
    desc: 'Graceful drop design with a polished, lightweight finish.',
    image: 'assets/images/product/earring.jpg',
    gold: 'assets/images/product/earring-gold.png',
    wtgold: 'assets/images/product/earring-wtgold.png',
    rsgold: 'assets/images/product/earring-rsgold.png',
  },
];

export async function seedIfEmpty() {
  const count = await prisma.product.count();
  if (count > 0) {
    return;
  }

  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { id: category.id },
      create: category,
      update: category,
    });
  }

  for (const product of PRODUCTS) {
    await prisma.product.create({ data: product });
  }

  console.log(`Seeded ${CATEGORIES.length} categories and ${PRODUCTS.length} products.`);
}
