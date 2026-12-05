import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCategory } from '../../data/product-catalog.model';

@Component({
  selector: 'app-collection-category-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './collection-category-card.component.html',
  styleUrl: './collection-category-card.component.scss',
  host: { class: 'collection-category-host' },
})
export class CollectionCategoryCardComponent {
  @Input({ required: true }) category!: ProductCategory;
}