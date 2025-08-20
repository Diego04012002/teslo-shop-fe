import { Component, input, ResourceRef } from '@angular/core';
import { ProductCardComponent } from '../product-card/product-card.component';
import { Product, ProductsResponse } from '@products/interfaces/product.interface';

@Component({
  selector: 'products-list',
  imports: [ProductCardComponent],
  templateUrl: './products-list.component.html',
})
export class ProductsListComponent {

  products = input.required<ResourceRef<ProductsResponse | undefined>>()

}
