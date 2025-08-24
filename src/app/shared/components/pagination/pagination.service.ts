import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PaginationService {
  private activatedRoute = inject(ActivatedRoute);

  limits=([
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

  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((params) => params.get('page') ? +params.get('page')! : 1),
      map(page => (isNaN(page) ? 1 : page))
    ),
    {
      initialValue: 1,
    }
  );

  currentLimit = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((params) => params.get('limit') ? +params.get('limit')! : 10),
      map(limit => {
        if(isNaN(limit) || this.limits.find(limit=>limit.value===+limit) ){
          return 10
        }
        return limit
      })
    ),
    {
      initialValue: 10,
    }
  );
}
