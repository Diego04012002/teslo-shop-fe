import { I18nSelectPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@products/services/products.service';
import { map } from 'rxjs';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsListComponent } from "@products/components/products-list/products-list.component";
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-gender-page',
  imports: [I18nSelectPipe, ProductsListComponent, PaginationComponent],
  templateUrl: './gender-page.component.html',
})
export class GenderPageComponent {
  activeRoute = inject(ActivatedRoute);
  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);

  gender = toSignal(
    this.activeRoute.params.pipe(
      map(({ gender }) => {
        return gender;
      })
    )
  );

  translateGender = {
    men: 'hombres',
    women: 'mujeres',
    kids: 'niños',
  };

  genderResource = rxResource({
    params: () => ({
      gender: this.gender(),
      limit:10,
      offset:this.paginationService.currentPage()-1
    }),
    stream: ({ params: { gender,offset,limit } }) =>
      this.productsService.getProducts({
        gender:this.gender(),
        offset:offset*limit,
        limit:limit
      }),
  });
}
