import { CommonModule } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationStart, Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, filter, takeUntil } from 'rxjs';
import {
  CatalogProduct,
  ProductMetalKey,
} from '../../data/product-catalog.model';
import {
  colorLabelsForProduct,
  dotClassForMetalKey,
  metalKeysForProduct,
} from '../../data/product-metals';
import { CATEGORY_FILTERS } from '../../data/products.data';
import { JewelleryShineDirective } from '../../directives/jewellery-shine.directive';
import { ProductCatalogService } from '../../services/product-catalog.service';
import { ProductsListScrollService } from '../../services/products-list-scroll.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, JewelleryShineDirective],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit, OnDestroy {
  readonly catalog = inject(ProductCatalogService);
  private readonly seo = inject(SeoService);
  private readonly listScroll = inject(ProductsListScrollService);
  private readonly destroy$ = new Subject<void>();
  private readonly searchInput$ = new Subject<string>();
  /** `undefined` = not read from storage yet; `null` = no restore. */
  private scrollToRestore: number | null | undefined = undefined;

  readonly filters = CATEGORY_FILTERS;
  activeCategory = 'all';
  searchTerm = '';
  allProducts: CatalogProduct[] = [];
  filteredProducts: CatalogProduct[] = [];
  categoryHeading = 'All';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.catalog.getProducts().subscribe((products) => {
      this.allProducts = products;
      this.applyFilter();
      this.scheduleScrollRestore();
    });

    this.route.queryParamMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const category = params.get('category') ?? 'all';
        this.searchTerm = params.get('q') ?? '';
        this.setCategory(category);
      });

    this.router.events
      .pipe(
        filter((e): e is NavigationStart => e instanceof NavigationStart),
        takeUntil(this.destroy$),
      )
      .subscribe((event) => {
        const to = event.url.split('?')[0];
        if (to.startsWith('/product/')) {
          this.listScroll.saveReturnQuery(this.activeCategory, this.searchTerm);
        }
      });

    this.searchInput$
      .pipe(debounceTime(280), takeUntil(this.destroy$))
      .subscribe((term) => {
        void this.router.navigate(['/products'], {
          queryParams: {
            ...(this.activeCategory !== 'all'
              ? { category: this.activeCategory }
              : {}),
            ...(term.trim() ? { q: term.trim() } : {}),
          },
          replaceUrl: true,
        });
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getCategoryLabel(id: string): string {
    return this.catalog.getCategoryLabel(id);
  }

  colorMetalKeys(item: CatalogProduct): ProductMetalKey[] {
    return metalKeysForProduct(item);
  }

  colorDotClass(key: ProductMetalKey): string {
    return dotClassForMetalKey(key);
  }

  colorDotsTitle(item: CatalogProduct): string {
    const labels = colorLabelsForProduct(item);
    if (!labels.length) return '';
    return `Photographed in ${labels.map((l) => l.toLowerCase()).join(', ')} gold`;
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.applyFilter();
    this.searchInput$.next(value);
  }

  clearSearch(): void {
    this.onSearchChange('');
  }

  selectCategory(categoryId: string): void {
    void this.router.navigate(['/products'], {
      queryParams: {
        ...(categoryId !== 'all' ? { category: categoryId } : {}),
        ...(this.searchTerm.trim() ? { q: this.searchTerm.trim() } : {}),
      },
    });
  }

  private setCategory(categoryId: string): void {
    const valid = this.filters.some((f) => f.id === categoryId);
    this.activeCategory = valid ? categoryId : 'all';
    this.applyFilter();
  }

  trackProduct(_index: number, item: CatalogProduct): string {
    return item.id;
  }

  private applyFilter(): void {
    let list =
      this.activeCategory === 'all'
        ? this.allProducts
        : this.allProducts.filter((p) => p.categoryId === this.activeCategory);

    this.categoryHeading =
      this.activeCategory === 'all'
        ? 'All'
        : this.catalog.getCategoryLabel(this.activeCategory);

    const q = this.searchTerm.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => this.matchesSearch(p, q));
    }

    this.filteredProducts = list;
    this.seo.applyProductsCategory(this.activeCategory, this.categoryHeading);
    this.scheduleScrollRestore();
  }

  private matchesSearch(p: CatalogProduct, q: string): boolean {
    const tag = (p.tag ?? '').toLowerCase();
    const qCompact = q.replace(/\s+/g, '');
    if (tag && (tag.includes(q) || tag.replace(/\s/g, '').includes(qCompact))) {
      return true;
    }
    const parts = [
      p.name,
      p.id,
      p.desc ?? '',
      ...colorLabelsForProduct(p),
    ];
    return parts.some((part) => part.toLowerCase().includes(q));
  }

  private scheduleScrollRestore(): void {
    if (!this.allProducts.length) return;
    if (this.scrollToRestore === undefined) {
      this.scrollToRestore = this.listScroll.consumeScrollTop();
    }
    if (this.scrollToRestore === null) return;
    const y = this.scrollToRestore;
    this.scrollToRestore = null;
    this.listScroll.clearReturnQuery();
    this.listScroll.restoreScrollTop(y);
  }
}