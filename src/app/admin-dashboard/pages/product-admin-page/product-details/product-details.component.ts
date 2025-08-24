import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductCarouselComponent } from '@products/components/product-carousel/product-carousel.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/formUtils';
import { FormErrorLabelComponent } from '@shared/components/pagination/form-error-label/form-error-label.component';
import { ProductsService } from '@products/services/products.service';
import { Router } from '@angular/router';
import { catchError, firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [
    ProductCarouselComponent,
    ReactiveFormsModule,
    FormErrorLabelComponent,
  ],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {
  router = inject(Router);
  productService = inject(ProductsService);
  product = input.required<Product>();
  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  isSaving = signal(false);
  wasSaved = signal(false);
  imageFileList: FileList | undefined = undefined;
  tempImages = signal<string[]>([]);

  imagesToCarousel = computed(() => {
    const imagesTempToCarousel = [
      ...this.product().images,
      ...this.tempImages(),
    ];

    return imagesTempToCarousel;
  });

  fb = inject(FormBuilder);

  ngOnInit(): void {
    this.setFormValue(this.product());
  }

  setFormValue(formLike: Partial<Product>) {
    this.productForm.reset(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(', ') });
  }

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: [
      '',
      [Validators.required, Validators.pattern(FormUtils.slugPattern)],
    ],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: [
      'men',
      [Validators.required, Validators.pattern(/men|women|unisex|kid/)],
    ],
  });

  onSizeChange(size: string) {
    const currentSizes = this.productForm.value.sizes ?? [];
    if (currentSizes.includes(size)) {
      currentSizes.splice(currentSizes.indexOf(size), 1);
    } else {
      currentSizes.push(size);
    }
    this.productForm.get('sizes')?.markAsTouched();
    this.productForm.patchValue({ sizes: currentSizes });
  }

  changeGender(gender: string) {
    this.productForm.patchValue({ gender: gender });
    this.productForm.get('gender')?.markAsTouched();
  }

  onFilesChanged(event: Event) {
    const fileList = (event.target as HTMLInputElement).files;
    this.tempImages.set([]);
    this.imageFileList = fileList ?? undefined;

    const imageUrl = Array.from(fileList ?? []).map((file) => {
      return URL.createObjectURL(file);
    });
    this.tempImages.set(imageUrl);
    this.productForm.markAsTouched();
  }

  async onSubmit() {
    const formValue = this.productForm.value;
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();
    if (!isValid) return;
    this.isSaving.set(true);

    const productLike: Partial<Product> = {
      ...(formValue as any),
      tags:
        formValue.tags
          ?.toLowerCase()
          .split(',')
          .map((tag) => tag.trim()) ?? [],
    };

    if (this.product().id === 'new') {
      const product = await firstValueFrom(
        this.productService.createProduct(productLike, this.imageFileList).pipe(
          catchError((error)=>{
            this.isSaving.set(false)
            throw error
          })
        )
      );
      this.router.navigate(['/admin/product', product.id]);
    } else {
      const product = await firstValueFrom(
        this.productService.updateProduct(this.product().id, productLike, this.imageFileList).pipe(
          catchError((error)=>{
            this.isSaving.set(false)
            throw error
          })
        )
      );
    }
    this.isSaving.set(false);
    this.wasSaved.set(true);
    setTimeout(() => {
      this.wasSaved.set(false);
    }, 3000);
  }
}
