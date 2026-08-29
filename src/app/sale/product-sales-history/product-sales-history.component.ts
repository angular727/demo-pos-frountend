import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-product-sales-history',
  templateUrl: './product-sales-history.component.html'
})
export class ProductSalesHistoryComponent implements OnInit {
  apiendpoint = 'sale';

  // Master Cache
  private masterDataMap = new Map<string, any>(); 
  
  filteredRecords: any[] = [];   
  displayedRecords: any[] = [];  

  // Range Tracking
  private minLoaded: string = ''; 
  private maxLoaded: string = '';

  isLoading = false;
  searchText: string = '';
  startDate: string = ''; 
  endDate: string = '';   

  pageSize = 100;
  currentPage = 1;
  totalQty = 0;
  totalGrandAmount = 0;

  constructor(private genericService: GenericService) { }

  ngOnInit(): void {
    this.initDefaultDates();
    this.fetchData(); 
  }

  initDefaultDates() {
    const today = new Date();
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(today.getDate() - 15);
    
    this.endDate = this.formatDate(today);
    this.startDate = this.formatDate(fifteenDaysAgo);
  }

  formatDate(date: Date) {
    return date.toISOString().split('T')[0];
  }

  fetchData() {
    let fetchStart = '';
    let fetchEnd = '';

    if (!this.minLoaded) {
      fetchStart = this.startDate;
      fetchEnd = this.endDate;
    } 
    else if (this.startDate < this.minLoaded) {
      fetchStart = this.startDate;
      const gapEnd = new Date(this.minLoaded);
      gapEnd.setDate(gapEnd.getDate() - 1);
      fetchEnd = this.formatDate(gapEnd);
    }
    else if (this.endDate > this.maxLoaded) {
      const gapStart = new Date(this.maxLoaded);
      gapStart.setDate(gapStart.getDate() + 1);
      fetchStart = this.formatDate(gapStart);
      fetchEnd = this.endDate;
    }

    if (fetchStart && fetchEnd && fetchStart <= fetchEnd) {
      this.fetchFromServer(fetchStart, fetchEnd);
    } else {
      this.applySmartFilter();
    }
  }

  private fetchFromServer(fStart: string, fEnd: string) {
    this.isLoading = true;
    const params = { startDate: fStart, endDate: fEnd };

    this.genericService.getAllWithQuery(this.apiendpoint, params)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: any) => {
          const invoices = res.data ? res.data : res;
    // Replace this part in fetchFromServer function:

invoices.forEach((inv: any) => {
  inv.saleDetail?.forEach((item: any) => {
    // Unique key ke liye item._id use karein taake agar aik order mein 
    // aik hi product 2 baar ho (different batches), to dono show hon.
    const key = item._id || `${inv.orderNo}_${item.productId}_${Math.random()}`; 
    
    if (!this.masterDataMap.has(key)) {
      this.masterDataMap.set(key, { ...item, saleDate: inv.saleDate, orderNo: inv.orderNo });
    }
  });
});

          if (!this.minLoaded || fStart < this.minLoaded) this.minLoaded = fStart;
          if (!this.maxLoaded || fEnd > this.maxLoaded) this.maxLoaded = fEnd;

          this.applySmartFilter();
        },
        error: () => this.isLoading = false
      });
  }


  applySmartFilter() {
  const search = this.searchText.toLowerCase().trim();
  const allRecords = Array.from(this.masterDataMap.values());

  // 1. Pehle Date aur Search input ke mutabiq filter karein
  const rawFiltered = allRecords.filter(item => {
    const d = item.saleDate.split('T')[0];
    const inRange = d >= this.startDate && d <= this.endDate;
    if (!inRange) return false;

    if (!search) return true;

    const isNameMatch = item.productName?.toLowerCase().includes(search);
    const isOrderMatch = item.orderNo?.toLowerCase().includes(search); 
    const isBarcodeMatch = item.productRef?.barcode?.toLowerCase().includes(search); 
    const isIdMatch = item.productId?.toString() === search; 
    const isBatchMatch = item.batchNumber?.toLowerCase().includes(search);

    return isNameMatch || isOrderMatch || isBarcodeMatch || isIdMatch || isBatchMatch;
  });

  // 2. Grouping Logic: Aik hi Order No aur Product ID walay items ko jama (plus) karein
  const groupedMap = new Map<string, any>();

  rawFiltered.forEach(item => {
    // Unique key banayen: OrderNo + ProductId ko mila kar
    const groupKey = `${item.orderNo}_${item.productId}`;

    if (groupedMap.has(groupKey)) {
      // Agar ye combination pehle se hai, toh sirf Qty aur Price plus karein
      const existingItem = groupedMap.get(groupKey);
      existingItem.saleQuantity = (existingItem.saleQuantity || 0) + (item.saleQuantity || 0);
      existingItem.totalPrice = (existingItem.totalPrice || 0) + (item.totalPrice || 0);
    } else {
      // Agar pehli baar aaya hai, toh Map mein add karein (clone kar ke taake original data safe rahe)
      groupedMap.set(groupKey, { ...item });
    }
  });

  // Map ko wapis array mein convert karein
  this.filteredRecords = Array.from(groupedMap.values());

  // 3. Sorting aur Totals update karein
  this.filteredRecords.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());
  this.updateTotals();
  this.resetPagination();
}

  updateTotals() {
    let q = 0, a = 0;
    for (let i = 0; i < this.filteredRecords.length; i++) {
      q += this.filteredRecords[i].saleQuantity || 0;
      a += this.filteredRecords[i].totalPrice || 0;
    }
    this.totalQty = q;
    this.totalGrandAmount = a;
  }

  resetPagination() {
    this.currentPage = 1;
    this.displayedRecords = this.filteredRecords.slice(0, this.pageSize);
  }

  onScroll(event: any) {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      if (this.displayedRecords.length < this.filteredRecords.length) {
        const start = this.currentPage * this.pageSize;
        const nextBatch = this.filteredRecords.slice(start, start + this.pageSize);
        this.displayedRecords.push(...nextBatch);
        this.currentPage++;
      }
    }
  }

downloadExcel() {
  if (this.filteredRecords.length === 0) {
    alert("Download karne ke liye koi data nahi hai!");
    return;
  }

  // 1. Excel ke Headers define karen
  const headers = ['Date', 'Order No', 'Product Name', 'Product ID', 'Barcode', 'Price', 'Qty', 'Total'];

  // 2. Data ko format karen (jo filteredRecords screen par hain)
  const rows = this.filteredRecords.map(item => [
    new Date(item.saleDate).toLocaleDateString('en-GB'), // Date format
    `"${item.orderNo}"`,           // Quotes isliye takey Excel isse number samajh kar format na kharab kare
    `"${item.productName}"`,       // Product Name
    item.productId,                // ID
    `"${item.productRef?.barcode || '---'}"`, // Barcode
    item.salePrice,                // Price
    item.saleQuantity,             // Qty
    item.totalPrice                // Total
  ]);

  // 3. CSV content banayen (Comma Separated Values)
  let csvContent = "data:text/csv;charset=utf-8,\ufeff"; // \ufeff is for Urdu/UTF-8 support
  csvContent += headers.join(",") + "\r\n"; // Header line

  rows.forEach(rowArray => {
    let row = rowArray.join(",");
    csvContent += row + "\r\n"; // Data lines
  });

  // 4. Download Link banayen aur click karwa den
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  
  // File ka naam
  const fileName = `Sales_Report_${this.startDate}_to_${this.endDate}.csv`;
  link.setAttribute("download", fileName);
  
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
}

  trackByFn(index: number, item: any) {
    return `${item.orderNo}_${item.productId}`;
  }
}