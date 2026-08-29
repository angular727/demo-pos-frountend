import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {
  private saleDataSubject = new BehaviorSubject<any>(null);
  saleData$ = this.saleDataSubject.asObservable();

  constructor() { }

  setSaleData(sale: any) {
    this.saleDataSubject.next(sale);
  }

  clearSaleData() {
    this.saleDataSubject.next(null);
  }
}