import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogProduct } from '../../data/product-catalog.model';
import { RING_SIZE_CHART, RING_SIZE_GUIDE } from '../../data/ring-size.data';
import { whatsAppUrl } from '../../data/site-contact';
import { ProductGallerySlide } from '../../data/product-views';
import { ProductCatalogService } from '../../services/product-catalog.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(ProductCatalogService);

  productId = '';
  catalogId = '';
  categoryId = '';
  categoryLabel = 'Products';
  catalogItem?: CatalogProduct;
  readonly ringSizeChart = RING_SIZE_CHART;
  readonly ringSizeGuide = RING_SIZE_GUIDE;
  size = '';

  get isRingProduct(): boolean {
    return this.categoryId === 'ring';
  }

  get productDescription(): string {
    return this.catalogItem?.desc?.trim() ?? '';
  }

  get productTag(): string | undefined {
    return this.catalogItem?.tag;
  }

  /** Catalogue SKU for WhatsApp (tag when set, otherwise route id). */
  get productSku(): string {
    return (this.productTag ?? this.catalogId).trim();
  }

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.catalog.getProduct(id).subscribe((product) => {
      this.selectedColor = 'Yellow Gold';
      this.loadProduct(id, product);
    });
  }

  categories = ['Ring', 'Pendant', 'Earring', 'Bracelet'];
  selectedCategory = 'Ring';

  colors = ['Yellow Gold', 'White Gold', 'Rose Gold'];
  purity = ['9K', '14K', '18K'];

  selectedColor = 'Yellow Gold';
  selectedPurity = '18K';

  selectedProduct = {
    name: 'Elegant Ring',
    image: 'assets/products/ring.jpg',
  };

  gallerySlides: ProductGallerySlide[] = [];
  activeSlideIndex = 0;

  get currentSlideUrl(): string {
    return (
      this.gallerySlides[this.activeSlideIndex]?.url ??
      this.selectedProduct.image
    );
  }

  get currentSlideLabel(): string {
    return (
      this.gallerySlides[this.activeSlideIndex]?.label ?? 'Product image'
    );
  }

  get hasMultipleSlides(): boolean {
    return this.gallerySlides.length > 1;
  }

  private refreshGallery(): void {
    if (this.catalogItem) {
      this.gallerySlides = this.catalog.getGallerySlides(
        this.catalogItem,
        this.selectedColor,
        this.productId,
      );
    } else {
      this.gallerySlides = [
        {
          url: this.selectedProduct.image,
          label: 'Front view',
          view: 'pres',
        },
      ];
    }
    this.activeSlideIndex = 0;
    if (this.gallerySlides[0]) {
      this.selectedProduct.image = this.gallerySlides[0].url;
    }
  }

  prevSlide(): void {
    if (this.gallerySlides.length <= 1) return;
    this.activeSlideIndex =
      (this.activeSlideIndex - 1 + this.gallerySlides.length) %
      this.gallerySlides.length;
    this.selectedProduct.image = this.currentSlideUrl;
  }

  nextSlide(): void {
    if (this.gallerySlides.length <= 1) return;
    this.activeSlideIndex =
      (this.activeSlideIndex + 1) % this.gallerySlides.length;
    this.selectedProduct.image = this.currentSlideUrl;
  }

  goToSlide(index: number): void {
    if (index < 0 || index >= this.gallerySlides.length) return;
    this.activeSlideIndex = index;
    this.selectedProduct.image = this.currentSlideUrl;
  }

  selectColor(c: string) {
    this.selectedColor = c;
    if (this.catalogItem) {
      this.refreshGallery();
      return;
    }
    if (c === 'Yellow Gold') {
      this.selectedProduct.image =
        'assets/images/product/' + this.productId + '-gold.png';
    } else if (c === 'Rose Gold') {
      this.selectedProduct.image =
        'assets/images/product/' + this.productId + '-rsgold.png';
    } else {
      this.selectedProduct.image =
        'assets/images/product/' + this.productId + '-wtgold.png';
    }
    this.refreshGallery();
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
  }

  getQuote() {
    const src = this.currentSlideUrl;
    const imageUrl = src.startsWith('http')
      ? src
      : `${window.location.origin}/${src.replace(/^\//, '')}`;

    const sizeLine =
      this.isRingProduct && this.size ? `Ring size: ${this.size}\n` : '';

    const detailLine = this.productDescription
      ? `\nDetails: ${this.productDescription}\n`
      : '';

    const message = `
🟡 Nizam Jewellers Inquiry

Name: ${this.selectedProduct.name}
SKU: ${this.productSku}
Category: ${this.categoryLabel}
Color: ${this.selectedColor}
Purity: ${this.selectedPurity}
${sizeLine}${detailLine}
Image: ${imageUrl}
  `;

    window.open(whatsAppUrl(message), '_blank');
  }

  loadProduct(id: string, catalogItem?: CatalogProduct) {
    this.catalogId = id;
    this.catalogItem = catalogItem;
    this.productId = this.catalog.getBaseProductId(id, catalogItem);
    this.categoryId = catalogItem?.categoryId ?? this.productId;
    this.categoryLabel = this.catalog.getCategoryLabel(this.categoryId);

    if (catalogItem) {
      this.selectedProduct = {
        name: catalogItem.name,
        image: catalogItem.image,
      };
      this.refreshGallery();
      return;
    }

    this.selectedProduct = {
      name: 'Custom Jewellery Piece',
      image: `assets/images/product/${this.productId}.jpg`,
    };
    this.refreshGallery();
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  showSizeGuide = false;

  openSizeGuide(): void {
    this.showSizeGuide = true;
    document.body.style.overflow = 'hidden';
  }

  closeSizeGuide(): void {
    this.showSizeGuide = false;
    document.body.style.overflow = '';
  }

  selectedDiamondType = 'Natural Diamond';

  activeDiamondInfo: 'lab' | 'natural' | null = null;

  showDiamondInfo(type: 'lab' | 'natural'): void {
    this.activeDiamondInfo = type;
  }

  hideDiamondInfo(): void {
    this.activeDiamondInfo = null;
  }
}
