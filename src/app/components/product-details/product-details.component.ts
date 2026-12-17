import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogProduct } from '../../data/product-catalog.model';
import {
  displaySpecRows,
  parseProductDesc,
  ProductPurity,
  ProductSpecRow,
} from '../../data/product-spec-purity';
import {
  RING_SIZE_CHART,
  RING_SIZE_GUIDE,
  RING_SIZE_GUIDE_MEDIA,
} from '../../data/ring-size.data';
import {
  BANGLE_SIZE_GUIDE_INTRO,
  BANGLE_SIZE_GUIDE_MEDIA,
  BANGLE_SIZE_GUIDE_STEPS,
  BRACELET_SIZE_GUIDE_MEDIA,
  ProductSizeKind,
  sizeFieldLabel,
  sizeKindForCategory,
  sizeOptionsForKind,
  sizeTextForOrder,
  weightNoteForKind,
} from '../../data/product-sizes.data';
import { SITE_SEO, whatsAppUrl } from '../../data/site-contact';
import { SiteSchemaService } from '../../services/site-schema.service';
import { ProductGallerySlide } from '../../data/product-views';
import { ProductCatalogService } from '../../services/product-catalog.service';
import { ProductsListScrollService } from '../../services/products-list-scroll.service';
import { WhatsappRequestService } from '../../services/whatsapp-request.service';
import { SeoService } from '../../services/seo.service';
import { AnalyticsService } from '../../services/analytics.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(ProductCatalogService);
  private readonly productsListScroll = inject(ProductsListScrollService);
  private readonly whatsappRequest = inject(WhatsappRequestService);
  private readonly seo = inject(SeoService);
  private readonly siteSchema = inject(SiteSchemaService);
  private readonly analytics = inject(AnalyticsService);

  quoteSending = false;

  productId = '';
  catalogId = '';
  categoryId = '';
  categoryLabel = 'Products';
  catalogItem?: CatalogProduct;
  readonly ringSizeChart = RING_SIZE_CHART;
  readonly ringSizeGuide = RING_SIZE_GUIDE;
  readonly ringGuideMedia = RING_SIZE_GUIDE_MEDIA;
  readonly bangleGuideMedia = BANGLE_SIZE_GUIDE_MEDIA;
  readonly braceletGuideMedia = BRACELET_SIZE_GUIDE_MEDIA;
  readonly bangleSizeGuideIntro = BANGLE_SIZE_GUIDE_INTRO;
  readonly bangleSizeGuideSteps = BANGLE_SIZE_GUIDE_STEPS;

  productSize = '';

  get sizeKind(): ProductSizeKind | null {
    return sizeKindForCategory(this.categoryId);
  }

  get sizeSelectOptions() {
    return this.sizeKind ? sizeOptionsForKind(this.sizeKind) : [];
  }

  get sizeLabel(): string {
    return this.sizeKind ? sizeFieldLabel(this.sizeKind) : '';
  }

  get sizeWeightNote(): string | null {
    return weightNoteForKind(this.sizeKind, this.catalogItem?.desc ?? '');
  }

  get sizeOrderLine(): string | null {
    return sizeTextForOrder(this.sizeKind, this.productSize);
  }

  get isRingProduct(): boolean {
    return this.categoryId === 'ring';
  }

  get productNarrative(): string {
    const desc = this.catalogItem?.desc?.trim() ?? '';
    return desc ? parseProductDesc(desc).narrative : '';
  }

  get productSpecRows(): ProductSpecRow[] {
    const desc = this.catalogItem?.desc?.trim() ?? '';
    if (!desc) {
      return [];
    }
    const { specs } = parseProductDesc(desc);
    if (!specs.length) {
      return [];
    }
    return displaySpecRows(
      specs,
      this.selectedPurity as ProductPurity,
      this.selectedColor,
    );
  }

  get productTag(): string | undefined {
    return this.catalogItem?.tag;
  }

  /** Breadcrumb back to listing — keeps category + search from before opening this product. */
  get productsReturnQuery(): Record<string, string> {
    const saved = this.productsListScroll.peekReturnQuery();
    const out: Record<string, string> = {};
    const cat = saved.category ?? this.categoryId;
    if (cat && cat !== 'all') out['category'] = cat;
    if (saved.q) out['q'] = saved.q;
    return out;
  }

  /** Catalogue SKU for WhatsApp (tag when set, otherwise route id). */
  get productSku(): string {
    return (this.productTag ?? this.catalogId).trim();
  }

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
    }
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.catalog.getProduct(id).subscribe((product) => {
      this.loadProduct(id, product);
    });
  }

  categories = ['Ring', 'Pendant', 'Earring', 'Bracelet'];
  selectedCategory = 'Ring';

  colors: string[] = ['Yellow Gold', 'White Gold', 'Rose Gold'];
  purity = ['9K', '14K', '18K'];

  selectedColor = 'Yellow Gold';
  selectedPurity = '18K';

  selectedProduct = {
    name: '',
    image: '',
  };

  gallerySlides: ProductGallerySlide[] = [];
  activeSlideIndex = 0;
  /** Shown only after preload succeeds (avoids blank flashes on large PNGs). */
  displayedImageUrl = '';
  imageLoading = false;
  carouselShine = false;
  carouselReveal = false;
  sparkleVisible = false;
  sparkleLeft = '42%';
  sparkleTop = '38%';

  private prefersReducedMotion = false;
  private lastShineAt = 0;
  /** Min ms between glare sweeps on the detail carousel. */
  private readonly shineCooldownMs = 7000;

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
          label: 'Top view',
          view: 'top',
        },
      ];
    }
    this.activeSlideIndex = 0;
    this.preloadSlideWindow(this.activeSlideIndex);
    void this.showSlideImage(this.currentSlideUrl);
  }

  /** Preload only the active slide and neighbors (not every metal/view at once). */
  private preloadSlideWindow(centerIndex: number): void {
    const slides = this.gallerySlides;
    if (!slides.length) return;
    const n = slides.length;
    const indices =
      n <= 3
        ? slides.map((_, i) => i)
        : [
            centerIndex,
            (centerIndex - 1 + n) % n,
            (centerIndex + 1) % n,
          ];
    for (const i of indices) {
      const url = slides[i]?.url;
      if (url) this.preloadUrl(url);
    }
  }

  private preloadUrl(url: string): void {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }

  private slideFallbackUrl(): string {
    return (
      this.catalogItem?.image ??
      this.catalogItem?.metals?.gold ??
      'assets/images/product/ring.jpg'
    );
  }

  private async showSlideImage(url: string): Promise<void> {
    if (!url) {
      return;
    }
    if (url === this.displayedImageUrl) {
      this.imageLoading = false;
      return;
    }

    this.imageLoading = true;
    this.carouselReveal = false;
    const loaded = await this.waitForImage(url);
    const finalUrl = loaded ? url : this.slideFallbackUrl();
    this.displayedImageUrl = finalUrl;
    this.selectedProduct.image = finalUrl;
    this.imageLoading = false;
    this.carouselReveal = true;
    this.triggerJewelleryShine();
  }

  onCarouselHover(): void {
    if (this.prefersReducedMotion || this.imageLoading) return;
    if (Date.now() - this.lastShineAt < this.shineCooldownMs) return;
    this.triggerJewelleryShine();
  }

  onShineAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'nj-jewellery-glare') {
      this.carouselShine = false;
    }
  }

  private triggerJewelleryShine(): void {
    if (this.prefersReducedMotion || this.imageLoading) return;
    const now = Date.now();
    if (now - this.lastShineAt < this.shineCooldownMs) return;
    this.lastShineAt = now;
    this.carouselShine = false;
    this.sparkleVisible = false;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.carouselShine = true;
        this.sparkleLeft = `${34 + Math.random() * 32}%`;
        this.sparkleTop = `${32 + Math.random() * 30}%`;
        this.sparkleVisible = true;
        window.setTimeout(() => {
          this.sparkleVisible = false;
        }, 2400);
      });
    });
  }

  private waitForImage(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      const finish = (ok: boolean) => {
        clearTimeout(timer);
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), 20000);
      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = url;
    });
  }

  private syncSlideImage(): void {
    void this.showSlideImage(this.currentSlideUrl);
  }

  prevSlide(): void {
    if (this.gallerySlides.length <= 1) return;
    this.activeSlideIndex =
      (this.activeSlideIndex - 1 + this.gallerySlides.length) %
      this.gallerySlides.length;
    this.preloadSlideWindow(this.activeSlideIndex);
    this.syncSlideImage();
  }

  nextSlide(): void {
    if (this.gallerySlides.length <= 1) return;
    this.activeSlideIndex =
      (this.activeSlideIndex + 1) % this.gallerySlides.length;
    this.preloadSlideWindow(this.activeSlideIndex);
    this.syncSlideImage();
  }

  goToSlide(index: number): void {
    if (index < 0 || index >= this.gallerySlides.length) return;
    this.activeSlideIndex = index;
    this.preloadSlideWindow(this.activeSlideIndex);
    this.syncSlideImage();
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
    if (this.quoteSending) return;

    const src = this.displayedImageUrl || this.currentSlideUrl;
    const imageUrl = src.startsWith('http')
      ? src
      : `${window.location.origin}/${src.replace(/^\//, '')}`;

    const form = new FormData();
    form.append('type', 'product_inquiry');
    form.append('productId', this.catalogId);
    form.append('productName', this.selectedProduct.name);
    form.append('sku', this.productSku);
    form.append('category', this.categoryLabel);
    form.append('color', this.selectedColor);
    form.append('purity', this.selectedPurity);
    form.append('diamondType', this.selectedDiamondType);
    if (this.sizeOrderLine) {
      form.append('sizeNote', this.sizeOrderLine);
      if (this.sizeKind === 'ring' && this.productSize) {
        form.append('ringSize', this.productSize);
      }
    }
    const descForForm = [this.productNarrative, ...this.productSpecRows.map((r) => `${r.label}: ${r.value}`)]
      .filter(Boolean)
      .join('\n');
    if (descForForm) {
      form.append('description', descForForm);
    }
    form.append('imageUrl', imageUrl);
    form.append('productUrl', window.location.href);

    const fallbackMessage = [
      'Nizam Jewellers Inquiry',
      '',
      `Name: ${this.selectedProduct.name}`,
      `SKU: ${this.productSku}`,
      `Category: ${this.categoryLabel}`,
      `Color: ${this.selectedColor}`,
      `Purity: ${this.selectedPurity}`,
      `Diamond: ${this.selectedDiamondType}`,
      this.sizeOrderLine ?? '',
      descForForm ? `Details: ${descForForm}` : '',
      `Image: ${imageUrl}`,
      `Product link: ${window.location.href}`,
    ]
      .filter(Boolean)
      .join('\n');

    this.analytics.trackEvent('generate_lead', {
      lead_type: 'product_inquiry',
      item_id: this.catalogId,
      item_name: this.selectedProduct.name,
      item_category: this.categoryLabel,
    });

    this.quoteSending = true;
    this.whatsappRequest
      .submit(form)
      .pipe(finalize(() => (this.quoteSending = false)))
      .subscribe({
        next: (res) =>
          this.whatsappRequest.openWhatsApp(res.data.whatsappShareUrl, {
            source: 'product_inquiry',
            item_id: this.catalogId,
          }),
        error: () =>
          this.whatsappRequest.openWhatsApp(whatsAppUrl(fallbackMessage), {
            source: 'product_inquiry_fallback',
            item_id: this.catalogId,
          }),
      });
  }

  loadProduct(id: string, catalogItem?: CatalogProduct) {
    this.productSize = '';
    this.catalogId = id;
    this.catalogItem = catalogItem;
    this.productId = this.catalog.getBaseProductId(id, catalogItem);
    this.categoryId = catalogItem?.categoryId ?? this.productId;
    this.categoryLabel = this.catalog.getCategoryLabel(this.categoryId);

    if (catalogItem) {
      this.colors = this.catalog.colorLabels(catalogItem);
      this.selectedColor = this.colors[0] ?? 'Yellow Gold';
      this.selectedProduct = {
        name: catalogItem.name,
        image: catalogItem.image,
      };
      this.refreshGallery();
      const desc =
        catalogItem.desc?.trim() ||
        `${catalogItem.name} — ${this.categoryLabel} in 14K gold at Nizam Jewellers, ${SITE_SEO.locationLabel}. Enquire on WhatsApp for pricing.`;
      const description = desc.slice(0, 160);
      this.seo.apply({
        title: `${catalogItem.name} | Nizam Jewellers ${SITE_SEO.shortLocality}`,
        description,
        path: `product/${id}`,
        ...(catalogItem.image.startsWith('http')
          ? { imageUrl: catalogItem.image }
          : { imagePath: catalogItem.image }),
      });
      this.siteSchema.setProductSchema({
        id,
        name: catalogItem.name,
        description: desc,
        imagePath: catalogItem.image,
        category: this.categoryLabel,
      });
      this.analytics.trackEvent('view_item', {
        item_id: id,
        item_name: catalogItem.name,
        item_category: this.categoryLabel,
      });
      return;
    }

    this.selectedProduct = {
      name: 'Custom Jewellery Piece',
      image: `assets/images/product/${this.productId}.jpg`,
    };
    this.refreshGallery();
    this.seo.apply({
      title: 'Jewellery Piece | Nizam Jewellers',
      description: `View design details and enquire on WhatsApp for a personalised quote from Nizam Jewellers, ${SITE_SEO.locationLabel}.`,
      path: `product/${id}`,
      imagePath: this.selectedProduct.image,
    });
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    this.siteSchema.clearProductSchema();
  }

  showSizeGuide = false;
  sizeGuideKind: 'ring' | 'bangle' | 'bracelet' | null = null;

  openSizeGuide(kind: 'ring' | 'bangle' | 'bracelet'): void {
    this.sizeGuideKind = kind;
    this.showSizeGuide = true;
    document.body.style.overflow = 'hidden';
  }

  closeSizeGuide(): void {
    this.showSizeGuide = false;
    this.sizeGuideKind = null;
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
