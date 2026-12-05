export function toCatalogProduct(row) {
  const metals = {};
  if (row.gold) metals.gold = row.gold;
  if (row.wtgold) metals.wtgold = row.wtgold;
  if (row.rsgold) metals.rsgold = row.rsgold;

  let views;
  if (row.viewsJson) {
    try {
      views = JSON.parse(row.viewsJson);
    } catch {
      views = undefined;
    }
  }

  return {
    id: row.id,
    categoryId: row.categoryId,
    name: row.name,
    desc: row.desc,
    image: row.image,
    tag: row.tag || undefined,
    metals: Object.keys(metals).length ? metals : undefined,
    views: views || undefined,
  };
}

const CATALOG_ASSET_CATEGORIES = new Set([
  'bracelet',
  'bangle',
  'earring',
  'pendent',
]);

/**
 * Bracelet/bangle/earring/pendent rows come from `products.json` (images, views).
 * Other categories stay on DB rows until admin/API owns them fully.
 */
export function mergeCatalogResponse(dbCategories, dbProducts, file) {
  const categories =
    file?.categories?.length > 0 ? file.categories : dbCategories;

  const byId = new Map();
  for (const row of dbProducts) {
    const product = toCatalogProduct(row);
    if (!CATALOG_ASSET_CATEGORIES.has(product.categoryId)) {
      byId.set(product.id, product);
    }
  }

  for (const product of file?.products ?? []) {
    if (CATALOG_ASSET_CATEGORIES.has(product.categoryId)) {
      byId.set(product.id, product);
    }
  }

  return {
    version: file?.version ?? 1,
    generatedAt: file?.generatedAt ?? new Date().toISOString(),
    categories,
    products: [...byId.values()].sort((a, b) => a.id.localeCompare(b.id)),
  };
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function uniqueProductId(prisma, name, requestedId) {
  const base = slugify(requestedId || name) || `piece-${Date.now()}`;
  let id = base;
  let n = 2;
  while (await prisma.product.findUnique({ where: { id } })) {
    id = `${base}-${n}`;
    n += 1;
  }
  return id;
}
