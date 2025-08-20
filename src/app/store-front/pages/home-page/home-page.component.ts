import { Component, inject, signal } from '@angular/core';
import { ProductsService } from '@products/services/products.service';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ProductsListComponent } from '@products/components/products-list/products-list.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductsListComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {
  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);

  productsResosource = rxResource({
    params: () => ({
      limit: 10,
      offset: this.paginationService.currentPage()-1,
      gender: '',
    }),
    stream: ({ params: { limit, offset, gender } }) =>
      this.productsService.getProducts({ limit, offset:offset*limit, gender }),
  });
}
