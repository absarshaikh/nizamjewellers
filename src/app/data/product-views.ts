import {
  CatalogProduct,
  ProductGalleryItem,
  ProductMetalKey,
  ProductView,
  ProductViewsByMetal,
} from './product-catalog.model';

export const PRODUCT_VIEW_ORDER: ProductView[] = ['pres', 'side', 'top'];

export const PRODUCT_VIEW_LABELS: Record<ProductView, string> = {
  pres: 'Front view',
  side: 'Side view',
  top: 'Top view',
};

export function colorToMetalKey(color: string): ProductMetalKey {
  if (color === 'Rose Gold') return 'rsgold';
  if (color === 'White Gold') return 'wtgold';
  return 'gold';
}

/** Normalize API `gallery[]` or `views` into views-by-metal. */
export function normalizeProductViews(
  product: CatalogProduct,
): ProductViewsByMetal | undefined {
  if (product.views && Object.keys(product.views).length > 0) {
    return product.views;
  }
  const gallery = product.gallery;
  if (!gallery?.length) return undefined;

  const views: ProductViewsByMetal = {};
  for (const item of gallery) {
    const { metal, view, url } = item;
    const layer = views[metal] ?? {};
    layer[view] = url;
    views[metal] = layer;
  }
  return views;
}

export interface ProductGallerySlide {
  url: string;
  label: string;
  view: ProductView;
}

export function gallerySlidesForColor(
  product: CatalogProduct,
  color: string,
  fallbackMetalUrl: (metal: ProductMetalKey) => string | undefined,
): ProductGallerySlide[] {
  const metal = colorToMetalKey(color);
  const views = normalizeProductViews(product)?.[metal];
  const slides: ProductGallerySlide[] = [];

  for (const view of PRODUCT_VIEW_ORDER) {
    const url =
      views?.[view] ??
      (view === 'pres'
        ? product.metals?.[metal] ?? fallbackMetalUrl(metal)
        : undefined);
    if (url) {
      slides.push({
        url,
        label: PRODUCT_VIEW_LABELS[view],
        view,
      });
    }
  }

  if (slides.length === 0) {
    const url =
      product.metals?.[metal] ??
      fallbackMetalUrl(metal) ??
      product.image;
    if (url) {
      slides.push({
        url,
        label: PRODUCT_VIEW_LABELS.pres,
        view: 'pres',
      });
    }
  }

  return slides;
}

/** Shape for future POST/PUT payloads. */
export function toGalleryPayload(
  views: ProductViewsByMetal,
): ProductGalleryItem[] {
  const items: ProductGalleryItem[] = [];
  for (const [metal, byView] of Object.entries(views)) {
    for (const [view, url] of Object.entries(byView ?? {})) {
      if (!url) continue;
      items.push({
        metal: metal as ProductMetalKey,
        view: view as ProductView,
        url,
      });
    }
  }
  return items;
}