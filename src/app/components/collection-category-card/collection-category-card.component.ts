import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCategory } from '../../data/product-catalog.model';
import { catalogAssetUrl } from '../../utils/catalog-asset-url';

@Component({
  selector: 'app-collection-category-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './collection-category-card.component.html',
  styleUrl: './collection-category-card.component.scss',
  host: { class: 'collection-category-host' },
})
export class CollectionCategoryCardComponent {
  readonly imageUrl = catalogAssetUrl;
  @Input({ required: true }) category!: ProductCategory;
}