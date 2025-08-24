import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import {
  Gender,
  Product,
  ProductsResponse,
} from '@products/interfaces/product.interface';
import { combineLatest, delay, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User,
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  private storageProducts = new Map<string, ProductsResponse>();
  private storageProduct = new Map<string, Product>();

  constructor() {}

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;
    const key = `${offset}-${gender ? gender : 'unisex'}-${limit}`;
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

  getProductById(id: string): Observable<Product> {
    if (id === 'new') return of(emptyProduct);
    if (this.storageProduct.has(id)) {
      return of(this.storageProduct.get(id)!);
    }
    return this.http.get<Product>(`${baseUrl}/products/${id}`).pipe(
      tap((product) => {
        this.storageProduct.set(id, product);
      })
    );
  }

  createProduct(
    productLike: Partial<Product>,
    imageFileList?: FileList
  ): Observable<Product> {
    // const currentImages = productLike.images ?? [];
    return this.uploadImages(imageFileList).pipe(
      map((imageName)=>{
        console.log(imageName)
        return {
          ...productLike,
          images: [...imageName]
        }
      }),
      switchMap((product)=>{
        return this.http.post<Product>(`${baseUrl}/products`, product)
      }),
      tap((product) => this.updateProductCache(product))
    )
  }

  updateProduct(
    id: string,
    product: Partial<Product>,
    imageFileList?: FileList
  ): Observable<Product> {
    const currentImages = product.images ?? [];
    return this.uploadImages(imageFileList).pipe(
      map((imageName)=>{
        return {
          ...product,
          images: [...currentImages, ...imageName]
        }
      }),
      switchMap((product)=>{
        return this.http.patch<Product>(`${baseUrl}/products/${id}`, product)
      }),
      tap((product) => this.updateProductCache(product))
    )
  }

  updateProductCache(product: Product) {
    const id = product.id;
    this.storageProduct.set(id, product);
    this.storageProducts.forEach((productsResponse) => {
      productsResponse.products = productsResponse.products.map(
        (currentProduct) => {
          return currentProduct.id == product.id ? product : currentProduct;
        }
      );
    });
  }

  uploadImages(images?: FileList): Observable<string[]> {
    if (!images) return of([]);

    const uploadObservables: Observable<string>[] = Array.from(images).map(
      (image) => this.uploadImage(image)
    );
    return combineLatest(uploadObservables).pipe(
      tap((res) => {
        console.log(res);
      })
    );
  }

  uploadImage(image?: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', image!);

    return this.http
      .post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
      .pipe(
        map((res) => {
          return res.fileName;
        })
      );
  }
}
