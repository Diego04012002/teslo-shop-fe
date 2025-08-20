import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Product,
  ProductsResponse,
} from '@products/interfaces/product.interface';
import { map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  private storageProducts = new Map<string, ProductsResponse>();
  private storageProduct= new Map<string, Product>();

  constructor() {}

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;
    const key = `${offset}-${gender ? gender : 'unisex'}-${limit}}`;
    if (this.storageProducts.has(key)) {
      return of(this.storageProducts.get(key)!);
    }
    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`, {
        params: {
          limit,
          offset,
          gender,
        },
      })
      .pipe(
        tap((products) => {
          this.storageProducts.set(key!, products);
        })
      );
  }

  getProductBySlug(slug: string): Observable<Product> {
    if (this.storageProduct.has(slug)) {
      return of(this.storageProduct.get(slug)!);
    }
    return this.http.get<Product>(`${baseUrl}/products/${slug}`).pipe(
      tap((product) => {
        this.storageProduct.set(slug, product);
      })
    );
  }
}
