import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  router=inject(Router)

  currentPage=input<number>(1)
  pages=input<number>(0)
  activePage=linkedSignal<number>(this.currentPage)
  currentLimit=input<number>(10)
  activeLimit=linkedSignal<number>(this.currentLimit)

  limits=signal([
    {
      value:10,
      label:'10'
    },
    {
      value:20,
      label:'20'
    },
    {
      value:50,
      label:'50'
    },
    {
      value:100,
      label:'100'
    }
  ])

  getPagesArray = computed(()=>{
    return Array.from({length:this.pages()},(_,i)=>i+1)
  })

  changeLimit(limit:number){
    this.activeLimit.set(limit)
    this.activePage.set(1)
    this.router.navigate([],{
      queryParams:{
        page:1,
        limit:limit
      }
    })
  }

}
