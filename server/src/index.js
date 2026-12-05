import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { requireAdmin, signAdminToken, verifyPassword, getAdminCredentials } from './auth.js';
import {
  mergeCatalogResponse,
  toCatalogProduct,
  uniqueProductId,
} from './catalog.js';
import { prisma } from './prisma.js';
import { seedIfEmpty } from './seed.js';
import { firstFile, productImageFields, publicUploadPath, uploadsDir } from './upload.js';
import { registerWhatsappRoutes } from './whatsapp-request.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const port = Number(process.env.PORT) || 4000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:4200';

app.use(
  cors({
    origin: corsOrigin.split(',').map((s) => s.trim()),
  }),
);
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

registerWhatsappRoutes(app);

app.get('/api/catalog', async (_req, res) => {
  const catalogPath = path.join(
    __dirname,
    '..',
    '..',
    'src',
    'assets',
    'catalog',
    'products.json',
  );
  let catalogFile = { categories: [], products: [] };
  try {
    catalogFile = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  } catch {
    // Fall back to DB-only catalog when JSON is missing.
  }

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({ orderBy: { createdAt: 'asc' } }),
  ]);

  res.json(
    mergeCatalogResponse(categories, products, catalogFile),
  );
});

app.post('/api/admin/login', (req, res) => {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();
  const password = String(req.body?.password || '');
  const creds = getAdminCredentials();

  if (email !== creds.email || !verifyPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  return res.json({ token: signAdminToken(), email: creds.email });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ email: req.admin.email });
});

app.get('/api/admin/products', requireAdmin, async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(products.map(toCatalogProduct));
});

app.get('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json(toCatalogProduct(product));
});

function applyUploadedImages(body, files) {
  const data = { ...body };
  for (const field of ['image', 'gold', 'wtgold', 'rsgold']) {
    const file = firstFile(files, field);
    if (file) {
      data[field] = publicUploadPath(file.filename);
    }
  }
  return data;
}

function productPayload(body) {
  return {
    name: String(body.name || '').trim(),
    desc: String(body.desc || '').trim(),
    categoryId: String(body.categoryId || '').trim(),
    tag: String(body.tag || '').trim() || null,
    image: body.image || '',
    gold: body.gold || null,
    wtgold: body.wtgold || null,
    rsgold: body.rsgold || null,
  };
}

app.post('/api/admin/products', requireAdmin, productImageFields, async (req, res) => {
  try {
    const merged = applyUploadedImages(req.body, req.files);
    const payload = productPayload(merged);

    if (!payload.name || !payload.categoryId) {
      return res.status(400).json({ error: 'Name and category are required' });
    }

    const category = await prisma.category.findUnique({
      where: { id: payload.categoryId },
    });
    if (!category) {
      return res.status(400).json({ error: 'Unknown category' });
    }

    if (!payload.image) {
      return res.status(400).json({ error: 'Listing image is required' });
    }

    const id = await uniqueProductId(prisma, payload.name, req.body.id);
    const product = await prisma.product.create({
      data: { id, ...payload },
    });
    return res.status(201).json(toCatalogProduct(product));
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not create product' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, productImageFields, async (req, res) => {
  try {
    const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const merged = applyUploadedImages(
      {
        image: existing.image,
        gold: existing.gold,
        wtgold: existing.wtgold,
        rsgold: existing.rsgold,
        ...req.body,
      },
      req.files,
    );
    const payload = productPayload(merged);

    if (!payload.name || !payload.categoryId) {
      return res.status(400).json({ error: 'Name and category are required' });
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: payload,
    });
    return res.json(toCatalogProduct(product));
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not update product' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  await prisma.product.delete({ where: { id: req.params.id } });
  return res.json({ ok: true });
});

const angularDist = path.join(__dirname, '..', '..', 'dist', 'nizam-jewellers', 'browser');
if (fs.existsSync(angularDist)) {
  app.use(express.static(angularDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(angularDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Request failed' });
});

async function start() {
  getAdminCredentials();
  await seedIfEmpty();
  app.listen(port, () => {
    console.log(`Nizam API running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
