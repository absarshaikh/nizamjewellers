import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProduct } from '../../data/product-catalog.model';
import { ProductCatalogService } from '../../services/product-catalog.service';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.scss'],
})
export class AdminProductsComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly labels = inject(ProductCatalogService);

  products: CatalogProduct[] = [];
  error = '';
  loading = true;

  ngOnInit(): void {
    this.reload();
  }

  categoryLabel(id: string): string {
    return this.labels.getCategoryLabel(id);
  }

  reload(): void {
    this.loading = true;
    this.api.listProducts().subscribe({
      next: (list) => {
        this.products = list;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.error || 'Could not load products.';
        this.loading = false;
      },
    });
  }

  remove(product: CatalogProduct): void {
    if (!confirm(`Delete “${product.name}”? This cannot be undone.`)) {
      return;
    }
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.products = this.products.filter((p) => p.id !== product.id);
      },
      error: (err) => {
        this.error = err?.error?.error || 'Could not delete product.';
      },
    });
  }
}
