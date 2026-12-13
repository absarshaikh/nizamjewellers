import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CollectionCategoryCardComponent } from '../collection-category-card/collection-category-card.component';
import { CatalogProduct, ProductCategory } from '../../data/product-catalog.model';
import {
  HERO_FACTS,
  HERO_SLIDE_DEFINITIONS,
  HeroSlideAction,
  HeroSlideDefinition,
} from '../../data/hero-slides';
import { PRODUCT_CATEGORIES } from '../../data/products.data';
import { ProductCatalogService } from '../../services/product-catalog.service';
import {
  getWeeklyRotationKey,
  weeklyPick,
} from '../../utils/weekly-random';

export interface HeroSlideView {
  id: string;
  tone: HeroSlideDefinition['tone'];
  flipMedia?: boolean;
  eyebrow?: string;
  headline: string;
  headlineAccent: string;
  lead: string;
  actions: HeroSlideAction[];
  imageUrl: string;
  imageAlt: string;
  productId?: string;
  productName?: string;
  productTag?: string;
  workshopCaption?: string;
  mediaLink?: string | null;
  isPromo?: boolean;
}

function isWithinDates(def: HeroSlideDefinition, today: string): boolean {
  if (def.showFrom && today < def.showFrom) return false;
  if (def.showUntil && today > def.showUntil) return false;
  return true;
}

function localIsoDate(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
  imports: [CommonModule, RouterLink, CollectionCategoryCardComponent],
})
export class HeroComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(ProductCatalogService);
  private readonly platformId = inject(PLATFORM_ID);

  products: ProductCategory[] = [...PRODUCT_CATEGORIES];
  slides: HeroSlideView[] = [];
  readonly facts = [...HERO_FACTS];
  activeIndex = 0;

  private readonly weeklyRotationKey = getWeeklyRotationKey();
  private autoplayTimer: ReturnType<typeof setTimeout> | null = null;
  private paused = false;
  private prefersReducedMotion = false;
  private firstDelayMs = 9000;
  private readonly slideIntervalMs = 5500;

  readonly assetUrl = (path: string) => this.catalog.assetUrl(path);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
    }

    this.catalog.load().subscribe((file) => {
      const catalogProducts = file.products ?? [];
      const categories =
        file.categories?.length > 0 ? file.categories : PRODUCT_CATEGORIES;
      this.products = this.categoryCardsWithCatalogImages(
        categories,
        catalogProducts,
      );
      const ringCount = catalogProducts.filter((p) => p.categoryId === 'ring')
        .length;
      this.slides = this.buildSlides(catalogProducts, ringCount);
      this.resetAutoplay();
    });
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  private categoryCardsWithCatalogImages(
    categories: ProductCategory[],
    catalogProducts: CatalogProduct[],
  ): ProductCategory[] {
    const catalogPhotoCategories = new Set([
      'ring',
      'bracelet',
      'bangle',
      'earring',
      'pendent',
      'necklace',
    ]);
    const weekKey = this.weeklyRotationKey;
    return categories.map((cat) => {
      if (!catalogPhotoCategories.has(cat.id)) {
        return cat;
      }
      const pool = catalogProducts.filter(
        (p) => p.categoryId === cat.id && p.image,
      );
      if (!pool.length) {
        return cat;
      }
      const pick = weeklyPick(pool, `home-category-${cat.id}`, weekKey);
      return pick ? { ...cat, image: pick.image } : cat;
    });
  }

  private buildSlides(
    catalogProducts: CatalogProduct[],
    ringCount: number,
  ): HeroSlideView[] {
    const byId = new Map(catalogProducts.map((p) => [p.id, p]));
    const today = localIsoDate();

    return HERO_SLIDE_DEFINITIONS.filter((def) => isWithinDates(def, today)).map((def) => {
      let lead = def.lead;

      if (def.kind === 'promo' && def.promoImage) {
        return {
          id: def.id,
          tone: def.tone,
          flipMedia: def.flipMedia,
          eyebrow: def.eyebrow,
          headline: def.headline,
          headlineAccent: def.headlineAccent,
          lead,
          actions: def.actions,
          imageUrl: def.promoImage,
          imageAlt: def.promoAlt ?? def.headline,
          mediaLink: '/products',
          isPromo: true,
        };
      }
      if (def.id === 'rings' && ringCount > 0) {
        lead = `${ringCount} ring designs: halos, bands and gemstone rings in yellow, white or rose gold. Choose your gold and diamonds, and our artisans make it in our workshop.`;
      }

      if (def.kind === 'workshop' && def.workshopKey) {
        const imagePath =
          def.workshopImage ??
          `assets/images/hero/workshop/${def.workshopKey}.jpg`;
        return {
          id: def.id,
          tone: def.tone,
          flipMedia: def.flipMedia,
          eyebrow: def.eyebrow,
          headline: def.headline,
          headlineAccent: def.headlineAccent,
          lead,
          actions: def.actions,
          imageUrl: imagePath,
          imageAlt: def.workshopCaption ?? def.headline,
          workshopCaption: def.workshopCaption,
          mediaLink: null,
        };
      }

      const product =
        (def.productId && byId.get(def.productId)) ||
        (def.productId
          ? catalogProducts.find((p) => p.image)
          : catalogProducts[0]);
      const image = product?.image?.trim() ?? '';
      return {
        id: def.id,
        tone: def.tone,
        flipMedia: def.flipMedia,
        eyebrow: def.eyebrow,
        headline: def.headline,
        headlineAccent: def.headlineAccent,
        lead,
        actions: def.actions,
        imageUrl: image,
        imageAlt: product?.name ?? 'Nizam Jewellers jewellery',
        productId: product?.id,
        productName: product?.name,
        productTag: product?.tag ?? product?.id?.toUpperCase(),
        mediaLink: product?.id ? `/product/${product.id}` : null,
      };
    }).filter((s) => s.imageUrl);
  }

  goTo(index: number): void {
    if (!this.slides.length) return;
    const n = this.slides.length;
    this.activeIndex = ((index % n) + n) % n;
    this.resetAutoplay();
  }

  next(): void {
    this.goTo(this.activeIndex + 1);
  }

  prev(): void {
    this.goTo(this.activeIndex - 1);
  }

  pauseAutoplay(): void {
    this.paused = true;
    this.stopAutoplay();
  }

  resumeAutoplay(): void {
    this.paused = false;
    this.resetAutoplay();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer) {
      clearTimeout(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  private resetAutoplay(): void {
    this.stopAutoplay();
    if (
      !isPlatformBrowser(this.platformId) ||
      this.prefersReducedMotion ||
      this.paused ||
      this.slides.length < 2
    ) {
      return;
    }
    const delay = this.firstDelayMs;
    this.firstDelayMs = this.slideIntervalMs;
    this.autoplayTimer = setTimeout(() => {
      this.next();
      this.scheduleNext();
    }, delay);
  }

  private scheduleNext(): void {
    this.stopAutoplay();
    if (this.prefersReducedMotion || this.paused || this.slides.length < 2) {
      return;
    }
    this.autoplayTimer = setTimeout(() => {
      this.next();
      this.scheduleNext();
    }, this.slideIntervalMs);
  }
}