import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CATEGORY_FILTERS } from '../../data/products.data';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-product-form.component.html',
  styleUrls: ['./admin-product-form.component.scss'],
})
export class AdminProductFormComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = CATEGORY_FILTERS.filter((c) => c.id !== 'all');

  productId = '';
  name = '';
  desc = '';
  categoryId = 'ring';
  tag = '';
  existingImage = '';
  existingGold = '';
  existingWtgold = '';
  existingRsgold = '';

  imageFile?: File;
  goldFile?: File;
  wtgoldFile?: File;
  rsgoldFile?: File;

  error = '';
  saving = false;

  get isEdit(): boolean {
    return Boolean(this.productId);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.productId = id;
    this.api.getProduct(id).subscribe({
      next: (product) => {
        this.name = product.name;
        this.desc = product.desc;
        this.categoryId = product.categoryId;
        this.tag = product.tag || '';
        this.existingImage = product.image;
        this.existingGold = product.metals?.gold || '';
        this.existingWtgold = product.metals?.wtgold || '';
        this.existingRsgold = product.metals?.rsgold || '';
      },
      error: (err) => {
        this.error = err?.error?.error || 'Product not found.';
      },
    });
  }

  onFile(field: 'image' | 'gold' | 'wtgold' | 'rsgold', event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (field === 'image') this.imageFile = file;
    if (field === 'gold') this.goldFile = file;
    if (field === 'wtgold') this.wtgoldFile = file;
    if (field === 'rsgold') this.rsgoldFile = file;
  }

  submit(): void {
    this.error = '';
    if (!this.name.trim() || !this.categoryId) {
      this.error = 'Name and category are required.';
      return;
    }
    if (!this.isEdit && !this.imageFile) {
      this.error = 'Please choose a listing image.';
      return;
    }

    const form = new FormData();
    form.append('name', this.name.trim());
    form.append('desc', this.desc.trim());
    form.append('categoryId', this.categoryId);
    form.append('tag', this.tag.trim());
    if (this.imageFile) form.append('image', this.imageFile);
    if (this.goldFile) form.append('gold', this.goldFile);
    if (this.wtgoldFile) form.append('wtgold', this.wtgoldFile);
    if (this.rsgoldFile) form.append('rsgold', this.rsgoldFile);

    this.saving = true;
    this.api.saveProduct(form, this.isEdit ? this.productId : undefined).subscribe({
      next: () => {
        this.saving = false;
        void this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error?.error || 'Could not save product.';
      },
    });
  }
}
