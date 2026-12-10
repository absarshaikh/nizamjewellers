import { CommonModule } from '@angular/common';
import { Component, ElementRef, AfterViewInit, OnInit, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CollectionCategoryCardComponent } from '../collection-category-card/collection-category-card.component';
import { CatalogProduct, ProductCategory } from '../../data/product-catalog.model';
import { PRODUCT_CATEGORIES } from '../../data/products.data';
import { ProductCatalogService } from '../../services/product-catalog.service';
import {
  getWeeklyRotationKey,
  weeklyPick,
  weeklySample,
} from '../../utils/weekly-random';

export interface HeroGallerySlide {
  productId: string;
  image: string;
  name: string;
}
@Component({
  selector: 'app-hero',
  standalone: true,
 templateUrl: './hero.component.html',
 styleUrls: ['./hero.component.scss'],
 imports: [CommonModule, RouterLink, CollectionCategoryCardComponent]
})

export class HeroComponent implements OnInit, AfterViewInit {
  @ViewChild('videoRef') videoRef!: ElementRef<HTMLVideoElement>;

  private readonly catalog = inject(ProductCatalogService);

  products: ProductCategory[] = [...PRODUCT_CATEGORIES];
  gallerySlides: HeroGallerySlide[] = [];
  /** ISO week key driving home imagery; updates when the calendar week changes. */
  weeklyRotationKey = getWeeklyRotationKey();
  readonly assetUrl = (path: string) => this.catalog.assetUrl(path);

  private static readonly GALLERY_SLIDE_COUNT = 12;

  ngOnInit(): void {
    this.weeklyRotationKey = getWeeklyRotationKey();

    this.catalog.load().subscribe((file) => {
      const catalogProducts = file.products ?? [];
      const weekKey = this.weeklyRotationKey;
      const categories =
        file.categories?.length > 0 ? file.categories : PRODUCT_CATEGORIES;
      this.products = this.categoryCardsWithCatalogImages(
        categories,
        catalogProducts,
        weekKey,
      );
      this.gallerySlides = this.buildGallerySlides(catalogProducts, weekKey);
    });

    this.updateView();
    window.addEventListener('resize', () => this.updateView());
    setInterval(() => this.next(), 3000);
  }

  /** Each category uses one catalogue product photo, rotated weekly. */
  private static readonly catalogPhotoCategories = new Set([
    'ring',
    'bracelet',
    'bangle',
    'earring',
    'pendent',
    'necklace',
  ]);

  private categoryCardsWithCatalogImages(
    categories: ProductCategory[],
    catalogProducts: CatalogProduct[],
    weekKey: string,
  ): ProductCategory[] {
    return categories.map((cat) => {
      if (!HeroComponent.catalogPhotoCategories.has(cat.id)) {
        return cat;
      }
      const pool = catalogProducts.filter(
        (p) => p.categoryId === cat.id && p.image,
      );
      if (!pool.length) {
        return cat;
      }
      const pick = weeklyPick(pool, `home-category-${cat.id}`, weekKey);
      if (!pick) {
        return cat;
      }
      return { ...cat, image: pick.image };
    });
  }

  private buildGallerySlides(
    catalogProducts: CatalogProduct[],
    weekKey: string,
  ): HeroGallerySlide[] {
    const pool = catalogProducts.filter((p) => p.image?.trim());
    if (!pool.length) {
      return [];
    }
    const picked = weeklySample(
      pool,
      HeroComponent.GALLERY_SLIDE_COUNT,
      'home-gallery',
      weekKey,
    );
    return picked.map((p) => ({
      productId: p.id,
      image: p.image,
      name: p.name,
    }));
  }

  ngAfterViewInit(): void {
    const video = this.videoRef.nativeElement;

    video.muted = true;
    video.volume = 0;

    video.play().catch(() => {
      /* autoplay blocked */
    });
  }

  currentIndex = 0;
  itemsPerView = 4;

  next() {
    const max = this.maxSlideIndex();
    if (this.currentIndex < max) {
      this.currentIndex++;
    } else {
      this.currentIndex = 0;
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      this.currentIndex = this.maxSlideIndex();
    }
  }

  private maxSlideIndex(): number {
    return Math.max(0, this.gallerySlides.length - this.itemsPerView);
  }

  updateView() {
    if (window.innerWidth < 640) {
      this.itemsPerView = 1;
    } else if (window.innerWidth < 1024) {
      this.itemsPerView = 2;
    } else {
      this.itemsPerView = 4;
    }

    if (this.currentIndex > this.maxSlideIndex()) {
      this.currentIndex = this.maxSlideIndex();
    }
  }
}