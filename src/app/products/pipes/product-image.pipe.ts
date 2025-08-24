import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

@Pipe({
  name: 'productImage'
})

export class ProductImagePipe implements PipeTransform {
  transform(images: string | string[] | null): string {
    if(images===null){
      return './assets/img/no-image.jpg'
    }
    if(typeof images === "string" && images.startsWith("blob:")){
      return images
    }
    if(typeof images === "string") return `${baseUrl}/files/product/${images}`
    const image = images[0]
    if(!image) return './assets/img/no-image.jpg'
    return `${baseUrl}/files/product/${images[0]}`

  }
}
