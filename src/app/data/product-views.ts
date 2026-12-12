import {
  CatalogProduct,
  ProductGalleryItem,
  ProductMetalKey,
  ProductView,
  ProductViewsByMetal,
} from './product-catalog.model';
import {
  colorLabelToMetalKey,
  metalKeysForProduct,
} from './product-metals';

/** Carousel order: first slide is the listing-style hero (top), then side, then front. */
export const PRODUCT_VIEW_ORDER: ProductView[] = ['top', 'side', 'pres'];

export const PRODUCT_VIEW_LABELS: Record<ProductView, string> = {
  pres: 'Front view',
  side: 'Side view',
  top: 'Top view',
};

const DISPLAY_VIEW_FALLBACK: ProductView[] = ['top', 'side', 'pres'];

export function colorToMetalKey(color: string): ProductMetalKey {
  const fromLabel = colorLabelToMetalKey(color);
  if (fromLabel) return fromLabel;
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

function slidesForMetal(
  product: CatalogProduct,
  metal: ProductMetalKey,
  fallbackMetalUrl: (metal: ProductMetalKey) => string | undefined,
): ProductGallerySlide[] {
  const views = normalizeProductViews(product)?.[metal];
  const slides: ProductGallerySlide[] = [];

  for (const view of PRODUCT_VIEW_ORDER) {
    const url =
      views?.[view] ??
      (view === DISPLAY_VIEW_FALLBACK[0]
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
        label: PRODUCT_VIEW_LABELS.top,
        view: 'top',
      });
    }
  }

  return dedupeSlidesByUrl(slides);
}

/** One carousel dot per distinct image (listing/top fallback must not duplicate pres). */
function dedupeSlidesByUrl(slides: ProductGallerySlide[]): ProductGallerySlide[] {
  const seen = new Set<string>();
  const out: ProductGallerySlide[] = [];
  for (const slide of slides) {
    if (seen.has(slide.url)) continue;
    seen.add(slide.url);
    out.push(slide);
  }
  return out;
}

export function gallerySlidesForColor(
  product: CatalogProduct,
  color: string,
  fallbackMetalUrl: (metal: ProductMetalKey) => string | undefined,
): ProductGallerySlide[] {
  const metal = colorToMetalKey(color);
  const primary = slidesForMetal(product, metal, fallbackMetalUrl);
  if (primary.length > 0) {
    return primary;
  }
  for (const alt of metalKeysForProduct(product)) {
    if (alt === metal) continue;
    const slides = slidesForMetal(product, alt, fallbackMetalUrl);
    if (slides.length > 0) return slides;
  }
  return primary;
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