import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CatalogProduct } from '../../data/product-catalog.model';
import { CATEGORY_FILTERS } from '../../data/products.data';
import { ProductCatalogService } from '../../services/product-catalog.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit {
  readonly catalog = inject(ProductCatalogService);
  private readonly seo = inject(SeoService);

  readonly filters = CATEGORY_FILTERS;
  activeCategory = 'all';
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
    });

    this.route.queryParamMap.subscribe((params) => {
      const category = params.get('category') ?? 'all';
      this.setCategory(category);
    });
  }

  getCategoryLabel(id: string): string {
    return this.catalog.getCategoryLabel(id);
  }

  selectCategory(categoryId: string): void {
    void this.router.navigate(['/products'], {
      queryParams: categoryId === 'all' ? {} : { category: categoryId },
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
    if (this.activeCategory === 'all') {
      this.filteredProducts = this.allProducts;
      this.categoryHeading = 'All';
    } else {
      this.filteredProducts = this.allProducts.filter(
        (p) => p.categoryId === this.activeCategory,
      );
      this.categoryHeading = this.catalog.getCategoryLabel(this.activeCategory);
    }
    this.seo.applyProductsCategory(this.activeCategory, this.categoryHeading);
  }
}
