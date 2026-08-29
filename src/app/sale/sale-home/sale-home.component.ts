import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { LocalStorageService } from 'src/app/services/localStorage.service';
import { ProductDbService } from 'src/app/services/product-indexDB.service';

import { InventoryDbService } from 'src/app/services/simple-indexDB.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { StorageKeys } from 'src/app/shared/constant/storage-keys';

@Component({
  selector: 'app-sale-home',
  templateUrl: './sale-home.component.html',
  styleUrls: ['./sale-home.component.scss']
})
export class SaleHomeComponent implements OnInit {

  constructor(private indexedDBService: InventoryDbService,
     private genericService: GenericService, private productDb:ProductDbService,private localstorageService:LocalStorageService,) { }
   private destroy$ = new Subject<void>();
   storageKeys = StorageKeys
 ngOnInit(): void {
   this.loadFromAPI();
   this.loadAndStorePaymentAccounts()
    this.storeWalkingCutomerInLocalStorage()
 }

  // private async loadFromAPI(): Promise<void> {
  //   try {
  //     console.log('Loading products from API...');
      
  //     const products = await this.genericService.getAllWithQuery(apiType.inventory).toPromise();
  //     console.log(`Fetched ${products.length} products from API`);
  //     this.indexedDBService.addBulkStocks(products as any[]);
      
  //     console.log(`Added ${products.length} products from API`);
  //   } catch (error) {
  //     console.error('Failed to load from API:', error);
  //   }
  // }
  private async loadFromAPI(): Promise<void> {
  try {
    const lastSync = localStorage.getItem('last_stock_sync');
    
    const query: any = {};
    if (lastSync) {
      query.updatedAt = { $gt: lastSync };
    }

    console.log(lastSync ? 'Syncing new updates...' : 'First time loading all products...');

    const response: any = await this.genericService.getAllWithQuery(apiType.inventory, query).toPromise();
    const products = response.data || response;

    if (products && products.length > 0) {
      await this.indexedDBService.addBulkStocks(products);
      const latestDate = products.reduce((max: string, item: any) => 
        item.updatedAt > max ? item.updatedAt : max, lastSync || '1970-01-01T00:00:00.000Z');
      
      localStorage.setItem('last_stock_sync', latestDate);
      
      console.log(`Successfully updated ${products.length} products.`);
    } else {
      console.log('Stock is already up-to-date.');
    }
  } catch (error) {
    console.error('Failed to load from API:', error);
  }
}
  ngOnDestroy() {
   this.destroy$.next();
    this.destroy$.complete();
  }
loadAndStorePaymentAccounts(): void {
  this.genericService.getAll(apiType.paymentAccount)
     .pipe(takeUntil(this.destroy$))
  .subscribe({
    next: (data) => {
     
      if(data && data.length > 0){ 
        this.localstorageService.storeData(this.storageKeys.paymentAccount, data);
      }
  
    }
  });
}
storeWalkingCutomerInLocalStorage(){
    this.genericService.getAll(apiType.customer)
    .subscribe({
        next:(res:any)=>{
        this.localstorageService.storeData('walkingCustomer', res)
       
        }
      })
  }

}


