import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import {
  CatalogProduct,
  ProductCatalogFile,
  ProductCategory,
  ProductMetalKey,
} from '../data/product-catalog.model';
import { CATALOG_API_CONFIG } from '../config/catalog-api.config';
import {
  PRODUCT_CATALOG,
  PRODUCT_CATEGORIES,
} from '../data/products.data';
import {
  colorLabelsForProduct,
  colorLabelToMetalKey,
  labelForMetalKey,
} from '../data/product-metals';
import {
  ProductGallerySlide,
  gallerySlidesForColor,
  normalizeProductViews,
} from '../data/product-views';
import { catalogAssetUrl } from '../utils/catalog-asset-url';

@Injectable({ providedIn: 'root' })
export class ProductCatalogService {
  private readonly http = inject(HttpClient);
  private catalog$?: Observable<ProductCatalogFile>;

  load(): Observable<ProductCatalogFile> {
    if (!this.catalog$) {
      const remote$ = CATALOG_API_CONFIG.preferApi
        ? this.http
            .get<ProductCatalogFile>(CATALOG_API_CONFIG.catalog)
            .pipe(catchError(() => of(null)))
        : of(null);

      const local$ = this.http
        .get<ProductCatalogFile>(CATALOG_API_CONFIG.staticCatalog)
        .pipe(catchError(() => of(null)));

      this.catalog$ = forkJoin({ remote: remote$, local: local$ }).pipe(
        map(({ remote, local }) =>
          this.mergeWithStaticCatalog(this.unifyCatalogSources(remote, local)),
        ),
        catchError(() => of(this.mergeWithStaticCatalog())),
        shareReplay(1),
      );
    }
    return this.catalog$;
  }

  getProducts(): Observable<CatalogProduct[]> {
    return this.load().pipe(map((c) => c.products ?? []));
  }

  getCategories(): Observable<ProductCategory[]> {
    return this.load().pipe(map((c) => c.categories ?? []));
  }

  getProduct(id: string): Observable<CatalogProduct | undefined> {
    return this.getProducts().pipe(
      map((list) => list.find((p) => p.id === id)),
    );
  }

  /** Site-root URL for a catalog image path. */
  assetUrl(path?: string | null): string {
    return catalogAssetUrl(path);
  }

  /** Short blurb for product grid cards (avoids rendering full spec sheets). */
  descPreview(desc?: string | null, maxLen = 140): string {
    const text = (desc ?? '').trim();
    if (!text) return '';
    const storyIdx = text.indexOf('\n\n');
    const lead =
      storyIdx >= 0
        ? text.slice(storyIdx + 2).trim()
        : text
            .split('\n')
            .find((line) => line.trim() && !line.includes(':'))
            ?.trim() ?? text.replace(/\s+/g, ' ');
    if (lead.length <= maxLen) return lead;
    return `${lead.slice(0, maxLen).trimEnd()}…`;
  }

  private isApiRichCatalogRow(product: CatalogProduct): boolean {
    const image = product.image ?? '';
    return Boolean(product.views) || /^https?:\/\//i.test(image);
  }

  getCategoryLabel(categoryId: string): string {
    const labels: Record<string, string> = {
      all: 'All',
      ring: 'Ring',
      bracelet: 'Bracelet',
      pendent: 'Pendants',
      bangle: 'Bangle',
      necklace: 'Necklace',
      earring: 'Earring',
    };
    return labels[categoryId] ?? 'Products';
  }

  getBaseProductId(catalogId: string, product?: CatalogProduct): string {
    return product?.id ?? catalogId;
  }

  colorLabels(product: CatalogProduct): string[] {
    const labels = colorLabelsForProduct(product);
    return labels.length
      ? labels
      : ['Yellow Gold', 'White Gold', 'Rose Gold'];
  }

  metalImage(
    product: CatalogProduct,
    color: string,
    fallbackBaseId: string,
  ): string {
    const key = colorLabelToMetalKey(color) ?? 'gold';

    const fromCatalog = product.metals?.[key];
    if (fromCatalog) {
      return catalogAssetUrl(fromCatalog);
    }

    return catalogAssetUrl(`assets/images/product/${fallbackBaseId}-${key}.png`);
  }

  getGallerySlides(
    product: CatalogProduct,
    color: string,
    fallbackBaseId: string,
  ): ProductGallerySlide[] {
    const slides = gallerySlidesForColor(product, color, (metal) => {
      return this.metalImage(
        product,
        labelForMetalKey(metal),
        fallbackBaseId,
      );
    });
    return slides.map((slide) => ({
      ...slide,
      url: catalogAssetUrl(slide.url),
    }));
  }

  private static readonly catalogAssetCategories = new Set([
    'ring',
    'bracelet',
    'bangle',
    'earring',
    'pendent',
  ]);

  private isCatalogAssetCategory(categoryId: string): boolean {
    return ProductCatalogService.catalogAssetCategories.has(categoryId);
  }

  /**
   * Remote API may omit or stale asset-backed rows — bundled JSON is canonical
   * for those categories (images, views, copy).
   */
  private unifyCatalogSources(
    remote: ProductCatalogFile | null,
    local: ProductCatalogFile | null,
  ): ProductCatalogFile | undefined {
    if (!remote && !local) {
      return undefined;
    }

    const byId = new Map<string, CatalogProduct>();

    for (const p of local?.products ?? []) {
      if (this.isCatalogAssetCategory(p.categoryId)) {
        byId.set(p.id, p);
      }
    }

    for (const p of remote?.products ?? []) {
      if (this.isCatalogAssetCategory(p.categoryId)) {
        continue;
      }
      byId.set(p.id, p);
    }

    for (const p of local?.products ?? []) {
      if (this.isCatalogAssetCategory(p.categoryId)) {
        continue;
      }
      if (!byId.has(p.id)) {
        byId.set(p.id, p);
      }
    }

    if (!remote?.products?.length) {
      for (const p of local?.products ?? []) {
        byId.set(p.id, p);
      }
    }

    const categories =
      local?.categories?.length && remote?.categories?.length
        ? local.categories
        : (local?.categories?.length
            ? local.categories
            : remote?.categories) ?? [];

    return {
      version: local?.version ?? remote?.version ?? 1,
      generatedAt: local?.generatedAt ?? remote?.generatedAt,
      categories,
      products: [...byId.values()],
    };
  }

  /** Static seed in code + unified JSON/API payload. */
  private mergeWithStaticCatalog(
    file?: ProductCatalogFile,
  ): ProductCatalogFile {
    const byId = new Map<string, CatalogProduct>();
    for (const p of PRODUCT_CATALOG) {
      if (this.isCatalogAssetCategory(p.categoryId)) {
        continue;
      }
      byId.set(p.id, { ...p });
    }
    for (const raw of file?.products ?? []) {
      const p = this.normalizeCatalogProduct(raw);
      const base = byId.get(p.id);
      const fromCatalogAsset = this.isCatalogAssetCategory(p.categoryId);

      byId.set(
        p.id,
        base
          ? {
              ...base,
              ...p,
              name: (fromCatalogAsset ? p.name || base.name : base.name || p.name),
              desc: (fromCatalogAsset ? p.desc || base.desc : base.desc || p.desc),
              tag: p.tag ?? base.tag,
              image: fromCatalogAsset
                ? p.image || base.image
                : p.image || base.image,
              metals: fromCatalogAsset
                ? { ...p.metals, ...base.metals }
                : { ...base.metals, ...p.metals },
              views: fromCatalogAsset
                ? p.views ?? base.views ?? this.mergeViews(base.views, p.views)
                : this.mergeViews(base.views, p.views),
              gallery: p.gallery ?? base.gallery,
            }
          : p,
      );
    }

    return {
      version: file?.version ?? 1,
      generatedAt: file?.generatedAt,
      categories: file?.categories?.length
        ? file.categories
        : [...PRODUCT_CATEGORIES],
      products: [...byId.values()].map((p) => this.normalizeCatalogProduct(p)),
    };
  }

  private normalizeCatalogProduct(product: CatalogProduct): CatalogProduct {
    const views = normalizeProductViews(product);
    const normalized: CatalogProduct = { ...product };
    if (views) {
      normalized.views = views;
      delete normalized.gallery;
    }
    return normalized;
  }

  private mergeViews(
    a?: CatalogProduct['views'],
    b?: CatalogProduct['views'],
  ): CatalogProduct['views'] | undefined {
    if (!a && !b) return undefined;

    const metalKeys = new Set<ProductMetalKey>([
      ...Object.keys(a ?? {}),
      ...Object.keys(b ?? {}),
    ] as ProductMetalKey[]);
    const merged: NonNullable<CatalogProduct['views']> = {};

    for (const metal of metalKeys) {
      const layer = { ...a?.[metal], ...b?.[metal] };
      if (Object.keys(layer).length > 0) {
        merged[metal] = layer;
      }
    }

    return Object.keys(merged).length > 0 ? merged : undefined;
  }
}
