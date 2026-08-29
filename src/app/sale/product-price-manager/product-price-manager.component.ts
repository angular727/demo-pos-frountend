import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-product-price-manager',
  templateUrl: './product-price-manager.component.html'
})
export class ProductPriceManagerComponent implements OnInit {
  options: any[] = [];
  customPrices: any = {}; 
  productIdValue: string = '';
  searchText: string = '';
  apiEndpoint = apiType.inventory;
  loading: boolean = false;

  constructor(private genericService: GenericService) {}

  ngOnInit(): void {
    // this.loadLocalPrices();
  }

  // loadLocalPrices() {
  //   const saved = localStorage.getItem('local_custom_prices');
  //   this.customPrices = saved ? JSON.parse(saved) : {};
  // }

  // 1. NAME SEARCH
  onManualSearch() {
    const term = this.searchText?.trim();
    if (!term) return;
    const query = { 'productName[0]': term };
    this.fetchInventoryData(query);
  }

  onproductId() {
    const productId = this.productIdValue?.trim();
    if (!productId) return;

    console.log("Scanning productId:", productId);
    
    // TRY THIS: Aksar inventory mein productId direct key hoti hai
    const query = { 'productId': productId }; 
    
    // Agar upar wala kaam na kare toh isse try karein:
    // const query = { 'productId[0]': productId };

    this.fetchInventoryData(query, true);
  }

  private fetchInventoryData(queryParams: any, isproductId: boolean = false) {
    this.loading = true;
    this.options = []; 

    // URL: inventory/50/1/desc
    this.genericService.getPaginatedWithQuery(this.apiEndpoint, 50, 1, queryParams, 'desc').subscribe({
      next: (results: any) => {
        console.log("API Response:", results); // Console mein check karein data aa raha hai ya nahi
        
        const finalData = results?.data || results?.docs || results;
        
        if (finalData && finalData.length > 0) {
          this.processResults(finalData);
          if (isproductId) this.productIdValue = ''; 
        } else {
          // Agar productId se data nahi mila, toh alert dikhaye
          alert(isproductId ? 'Stock not found for productId.' : 'No products found.');
        }
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error("API Error:", err);
      }
    });
  }

  processResults(results: any[]) {
    if (!results || !Array.isArray(results)) return;

    this.options = results.map(item => {
      const inventoryId = item._id; 
      const pRef = (item.productRef && item.productRef.length > 0) ? item.productRef[0] : null;
      
      item.displayName = item.productName || (pRef ? pRef.name : 'No Name');
      item.batch = item.batchNumber || 'N/A';
      item.dbPrice = item.salePrice || 0;
      item.dbDiscount = item.saleDiscount || 0;

      const localData = this.customPrices[inventoryId];
      if (localData) {
        item.salePrice = localData.salePrice;
        item.saleDiscount = localData.saleDiscount;
        item.isCustom = true;
      } else {
        item.salePrice = item.dbPrice;
        item.saleDiscount = item.dbDiscount;
        item.isCustom = false;
      }
      return item;
    });
  }

  // savePriceLocally(product: any) {
  //   this.customPrices[product._id] = {
  //     salePrice: Number(product.salePrice),
  //     saleDiscount: Number(product.saleDiscount)
  //   };
  //   console.log('Saving price locally for product:', product);
  //   this.genericService.updateById(apiType.inventory, product, product._id).subscribe({
  //     next: (res) => {
  //       console.log('Price updated successfully for product:', product);
  //       alert('Price updated successfully!');
  //     },
  //     error: (err) => {
  //       console.error('Error updating price:', err);
  //       alert('Failed to update price. Please try again.');
  //     }
  //   });
  // }

savePrice(product: any) {
  const payload = {
    // user:"6979e305da5ed118ab9fb0d9",
    salePrice: Number(product.salePrice),
    saleDiscount: Number(product.saleDiscount)
  };
   console.log('Updating price for product:', product, 'with payload:', payload, 'and ID:', product._id);
  // return
  this.genericService.updateById(this.apiEndpoint, payload, product._id).subscribe({
    next: (res: any) => {
      alert('Update Successful!');
    },
    error: (err) => {
      alert('Update failed.');
    }
  });
}





  resetToOriginal(product: any) {
    if (this.customPrices[product._id]) {
      delete this.customPrices[product._id];
      localStorage.setItem('local_custom_prices', JSON.stringify(this.customPrices));
      product.salePrice = product.dbPrice;
      product.saleDiscount = product.dbDiscount;
      product.isCustom = false;
    }
  }


  getUserLabel(userId: string): string {
  const userMap: any = {
    '6903399d36c9d4161f3138e1': 'IBGS',
    '6974988efbe21cf122fc1d2c': "Ilahi Baksh & Son's",
    '6974dda2b62fe6780e7e1a07': 'Test',
    '6979e305da5ed118ab9fb0d9': 'IB _Traders',

  };

  return userMap[userId] || userId;
}
}