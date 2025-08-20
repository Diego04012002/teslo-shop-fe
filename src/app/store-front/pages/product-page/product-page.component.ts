import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@products/services/products.service';
import { of } from 'rxjs';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarouselComponent],
  templateUrl: './product-page.component.html',
})
export class ProductPageComponent {

  activeRoute = inject(ActivatedRoute)
  productService = inject(ProductsService)


  idSlug:string=this.activeRoute.snapshot.params['idSlug'] ?? ""


  productResource = rxResource({
    params: ()=>({
      idSlug:this.idSlug
    }),
    stream: ({params:{idSlug}}) => {
      if(idSlug === '') return of(null)
      return this.productService.getProductBySlug(idSlug)
    }
  })
}
