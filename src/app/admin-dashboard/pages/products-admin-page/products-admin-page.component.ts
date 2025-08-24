import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductTableComponent } from '@products/components/product-table/product-table.component';
import { ProductsService } from '@products/services/products.service';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {
  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);

  productsPerPage=signal(10)

  productsResosource = rxResource({
    params: () => ({
      limit: this.paginationService.currentLimit(),
      offset: this.paginationService.currentPage()-1,
      gender: '',
    }),
    stream: ({ params: { limit, offset, gender } }) =>
      this.productsService.getProducts({ limit:limit, offset:offset*limit, gender }),
  });
}
