import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { query } from 'express';

@Component({
  selector: 'app-over-all-report',
  templateUrl: './over-all-report.component.html'
})
export class OverAllReportComponent implements OnInit {
  apiEndpoint = apiType.salePurchaseReport; 
  fullData: any = null;
  filteredProducts: any[] = [];
  loading: boolean = false;
  private searchSubject = new Subject<string>();
  // Filter states
  searchTerm: string = '';
  activePeriod: string = 'today';
  startDate: string = '';
  endDate: string = '';
  viewMode: 'table' | 'card' = 'table'; 

  constructor(private genericService: GenericService, private popupService: PopupService) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
    debounceTime(500),
    distinctUntilChanged()
  ).subscribe(() => {
    this.getReport(this.activePeriod);
  });
    this.getReport('today');

    this.getbyId("2302");
  }

  getReport(period: string) {
    this.activePeriod = period;
    this.loading = true;

    // 1. Base query with period
    let url = `${this.apiEndpoint}?period=${period}`;

    // 2. Add Custom Dates if period is 'custom'
    if (period === 'custom') {
      if (this.startDate) url += `&startDate=${this.startDate}`;
      if (this.endDate) url += `&endDate=${this.endDate}`;
    }

    // 3. Search Logic as per your Query Specs
    if (this.searchTerm) {
      const term = this.searchTerm.trim();
      
      // Check if it's a MongoDB ObjectId (24 chars hex)
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(term);
      
      if (isObjectId) {
        url += `&productRef=${term}`;
      } 
      // Check if it's a Product ID (Numeric)
      else if (!isNaN(Number(term))) {
        url += `&productId=${term}`;
      } 
      // Otherwise, treat as Product Name
      else {
        url += `&productName=${encodeURIComponent(term)}`;
      }
    }

    this.genericService.getAll(url).subscribe({
      next: (res: any) => {
        this.fullData = res;
        this.filteredProducts = res.products || []; // Server filtered data
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.popupService.openModal({ error: true }, 'Failed to fetch analytics').subscribe();
      }
    });
  }

  // Input field change handler
  // onSearchChange() {
  //   this.getReport(this.activePeriod);
  // }
  onSearchChange() {
  this.searchSubject.next(this.searchTerm);
}

  toggleView(mode: 'table' | 'card') {
    this.viewMode = mode;
  }


exportToExcel() {
  if (!this.filteredProducts || this.filteredProducts.length === 0) return;

  // 1. تمام کالمز کے ہیڈرز (Headers) جو ٹیبل میں موجود ہیں
  const headers = [
    "Product Name", 
    "Product ID", 
    "Pur. Qty", 
    "Pur. Amount", 
    "Pur. Avg Price", 
    "Batch Count",
    "Sales Qty", 
    "Sales Amount", 
    "Discount", 
    "Sales Avg Price", 
    "Trx Count",
    "Returns", 
    "Adjustments",
    "Available Stock", 
    "Theoretical Stock", 
    "Discrepancy",
    "COGS", 
    "Net Profit", 
    "Gross Margin %"
  ];

  // 2. ڈیٹا میپنگ (Mapping Data) - ہر ایک پراپرٹی کو ٹیبل کے مطابق نکالا گیا ہے
  const rows = this.filteredProducts.map(p => [
    `"${p.productName}"`,              // نام میں کوما ہو سکتا ہے اس لیے کوٹس لگائے ہیں
    `"${p.productId}"`,
    p.purchase.totalUnits,
    p.purchase.totalAmount,
    p.purchase.avgUnitPrice,
    p.purchase.batchCount,
    p.sales.totalQuantity,
    p.sales.totalAmount,
    p.sales.totalDiscount,
    p.sales.avgSalePrice,
    p.sales.transactionCount,
    p.purchaseReturns.totalUnits,
    p.adjustments.net,
    p.stock.currentAvailable,
    p.stock.theoreticalStock,
    p.stock.stockDiscrepancy,
    p.profit.costOfGoodsSold,
    p.profit.calculated,
    `"${p.profit.grossMargin}%"`
  ]);

  // 3. CSV فارمیٹ بنانا
  // \uFEFF اس لیے لگایا ہے تاکہ Excel اردو یا خاص حروف کو صحیح طرح دکھائے
  let csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
    + headers.join(",") + "\n" 
    + rows.map(e => e.join(",")).join("\n");

  // 4. ڈاؤن لوڈ لنک بنانا
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  
  // فائل کا نام تاریخ کے ساتھ
  const fileName = `Inventory_Report_${this.activePeriod}_${new Date().toISOString().slice(0,10)}.csv`;
  link.setAttribute("download", fileName);
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}




getbyId(id: string) {
 const params = { productId:id }
  this.genericService.getAllWithQuery(this.apiEndpoint, params)
    .subscribe(res => {
      console.log(res);
    });
}


}