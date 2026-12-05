import { CommonModule } from '@angular/common';
import { Component, ElementRef, AfterViewInit, OnInit, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CollectionCategoryCardComponent } from '../collection-category-card/collection-category-card.component';
import { CatalogProduct, ProductCategory } from '../../data/product-catalog.model';
import { PRODUCT_CATEGORIES } from '../../data/products.data';
import { ProductCatalogService } from '../../services/product-catalog.service';

declare var bootstrap: any;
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

  ngOnInit(): void {
    this.catalog.load().subscribe((file) => {
      const categories =
        file.categories?.length > 0 ? file.categories : PRODUCT_CATEGORIES;
      this.products = this.categoryCardsWithCatalogImages(
        categories,
        file.products ?? [],
      );
    });

    this.updateView();
    window.addEventListener('resize', () => this.updateView());
    setInterval(() => this.next(), 3000);
  }

  /** Asset-backed categories use a real catalogue photo on the home strip. */
  private static readonly catalogPhotoCategories = new Set([
    'bracelet',
    'bangle',
    'earring',
    'pendent',
  ]);

  private categoryCardsWithCatalogImages(
    categories: ProductCategory[],
    catalogProducts: CatalogProduct[],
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
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return { ...cat, image: pick.image };
    });
  }

  ngAfterViewInit(): void {
    const video = this.videoRef.nativeElement;

    video.muted = true;
    video.volume = 0;

    // Force play again (important for some browsers)
    video.play().catch(() => {
      // autoplay blocked silently
    });

     const el = document.querySelector('#carouselExample');

    if (el) {
      new bootstrap.Carousel(el, {
        interval: 3000,
        ride: 'carousel',
        pause: false,
        wrap: true
      });
    }
  }

  images = [
  'assets/images/image1.jpeg',
  'assets/images/image2.jpeg',
  'assets/images/image3.jpeg',
  'assets/images/image4.jpeg',
  'assets/images/image5.jpeg',
  'assets/images/image1.jpeg',
  'assets/images/image2.jpeg',
  'assets/images/image3.jpeg',
  'assets/images/image4.jpeg',
  'assets/images/image5.jpeg'
];

currentIndex = 0;
itemsPerView = 4;

next() {
  if (this.currentIndex < this.images.length - this.itemsPerView) {
    this.currentIndex++;
  } else {
    this.currentIndex = 0; // loop
  }
}

prev() {
  if (this.currentIndex > 0) {
    this.currentIndex--;
  } else {
    this.currentIndex = this.images.length - this.itemsPerView;
  }
}

updateView() {
  if (window.innerWidth < 640) {
    this.itemsPerView = 1;
  } else if (window.innerWidth < 1024) {
    this.itemsPerView = 2;
  } else {
    this.itemsPerView = 4;
  }

  const maxIndex = Math.max(0, this.images.length - this.itemsPerView);
  if (this.currentIndex > maxIndex) {
    this.currentIndex = maxIndex;
  }
}

//product

}