import { Component, OnInit, OnDestroy } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, take } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-user-sales',
  templateUrl: './user-sales.component.html'
})
export class UserSalesComponent implements OnInit, OnDestroy {
  salesList: any[] = [];         // Poora data (Totals ke liye)
  displayedSales: any[] = [];    // Scroll loading ke liye (50 items)
  itemsToDisplay: number = 50;   
  
  private allCachedSales: any[] = []; 
  private lastCacheMeta = { startDate: '', endDate: '', userId: '' };

  users: any[] = [];
  isAdmin: boolean = false;
  isLoading: boolean = false; // Loader control variable

  totalBillSum: number = 0;
  totalReceivedSum: number = 0;
  totalDiscountSum: number = 0;
  totalProfitSum: number = 0;
  totalQtySum: number = 0;

  searchTerm: string = '';
  startDate: string = '';
  endDate: string = '';
  selectedUserId: string = ''; 
  loggedInUserId: string = '';

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(private genericService: GenericService, private router: Router, private authService: AuthService) { }

  ngOnInit(): void {
    const today = new Date().toISOString().split('T')[0];
    this.startDate = today;
    this.endDate = today;
    this.getLoggedInUser();
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500), distinctUntilChanged()).subscribe(() => this.loadData());
  }

  getLoggedInUser() {
    this.authService.getUserDetails().pipe(take(1)).subscribe((user: any) => {
      if (user) {
        this.loggedInUserId = user.id || user._id;
        this.isAdmin = user.role === 'admin' || user.isAdmin === true;
        if (this.isAdmin) this.getUsersList();
        this.loadData();
      }
    });
  }

  getUsersList() {
    this.genericService.getAll('users').subscribe({ next: (res: any) => this.users = res.data || res || [] });
  }

private processRawSales(rawData: any[]): any[] {
  return rawData.map((sale: any) => {
    let rowQty = 0, rowDiscount = 0, rowProfit = 0;
    let seenProducts = new Set(); // Unique products ko track karne ke liye

    if (sale.saleDetail) {
      sale.saleDetail.forEach((item: any) => {
        const qty = Number(item.saleQuantity || 0);
        rowQty += qty;

        const salePrice = Number(item.salePrice || 0);
        const purchasePrice = Number(item.batchDetails?.unitPrice || 0);
        
        // Pehle Baghair discount ke profit jama karein
        rowProfit += (salePrice - purchasePrice) * qty;

        // Product ID check karein (agar product repeat ho raha hai to discount skip hoga)
        const pId = item.productRef?._id || item.productId; 
        if (!seenProducts.has(pId)) {
          rowDiscount += Number(item.saleDiscount || 0);
          seenProducts.add(pId); // Is product ko 'checked' mark kar diya
        }
      });
    }

    rowProfit = rowProfit - rowDiscount;

// Naya tareeka poori purchase cost calculate karega (Qty * Purchase Price)
let rowPurchaseTotal = 0;
if (sale.saleDetail) {
  sale.saleDetail.forEach((item: any) => {
    const qty = Number(item.saleQuantity || 0);
    const pPrice = Number(item.batchDetails?.unitPrice || 0);
    rowPurchaseTotal += (pPrice * qty);
  });
}

return { ...sale, calcQty: rowQty, calcDiscount: rowDiscount, calcProfit: rowProfit, purchaseTotal: rowPurchaseTotal };
  });
}

//   private processRawSales(rawData: any[]): any[] {
//   return rawData.map((sale: any) => {
//     let rowQty = 0, rowDiscount = 0, rowProfit = 0;
//     if (sale.saleDetail) {
//       sale.saleDetail.forEach((item: any) => {
//         const qty = Number(item.saleQuantity || 0);
//         rowQty += qty;

//         const itemDiscount = Number(item.saleDiscount || 0);
//         rowDiscount += itemDiscount;

//         // --- New Fixed Logic ---
//         const salePrice = Number(item.salePrice || 0);
//         const purchasePrice = Number(item.batchDetails?.unitPrice || 0);
        
//         // (1250 - 1110) * 1 - 50 = 90
//         rowProfit += ((salePrice - purchasePrice) * qty) - itemDiscount;
//       });
//     }
//     return { ...sale, calcQty: rowQty, calcDiscount: rowDiscount, calcProfit: rowProfit };
//   });
// }

  loadData() {
    const targetId = this.isAdmin ? this.selectedUserId : this.loggedInUserId;
    const isSameUser = this.lastCacheMeta.userId === targetId;
    const isWithinDateRange = this.startDate >= this.lastCacheMeta.startDate && this.endDate <= this.lastCacheMeta.endDate;

    // Cache logic: Agar data variable mein hai to server nahi jayenge
    if (this.allCachedSales.length > 0 && isSameUser && isWithinDateRange && this.searchTerm.trim() === '') {
      this.filterCacheLocally();
      return;
    }

    // Server request logic
    this.isLoading = true; // Loader START
    this.salesList = [];
    this.displayedSales = [];

    const paramsObj: any = { startDate: this.startDate || '', endDate: this.endDate || '', search: '' };

    this.genericService.getAllByUser(apiType.sale, targetId, paramsObj).subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.allCachedSales = this.processRawSales(rawData);
        this.lastCacheMeta = { startDate: this.startDate, endDate: this.endDate, userId: targetId };
        this.salesList = [...this.allCachedSales];
        
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false; // Loader STOP
      },
      error: (err) => { 
        console.error(err); 
        this.isLoading = false; // Loader STOP on error
      }
    });
  }

  private filterCacheLocally() {
    const start = new Date(this.startDate).getTime();
    const end = new Date(this.endDate).getTime();
    this.salesList = this.allCachedSales.filter(sale => {
      const saleDate = new Date(sale.createdAt || sale.saleDate).getTime();
      return saleDate >= start && saleDate <= (end + 86400000);
    });
    this.resetPagination();
    this.calculateGrandTotals();
  }

  resetPagination() {
    this.itemsToDisplay = 50;
    this.updateDisplayedSales();
  }

  updateDisplayedSales() {
    this.displayedSales = this.salesList.slice(0, this.itemsToDisplay);
  }

  onTableScroll(event: any) {
    const element = event.target;
    if (element.scrollHeight - element.scrollTop <= element.clientHeight + 20) {
      if (this.itemsToDisplay < this.salesList.length) {
        this.itemsToDisplay += 50;
        this.updateDisplayedSales();
      }
    }
  }

  onSearchChange() {
    const currentSearch = this.searchTerm.trim();
    if (!currentSearch) { this.loadData(); return; }

    this.isLoading = true; // Loader START
    const paramsObj = { 'orderNo[0]': currentSearch };
    this.genericService.getPaginatedWithQuery('sale', 50, 1, paramsObj, 'desc').subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.salesList = this.processRawSales(rawData);
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false; // Loader STOP
      },
      error: (err) => { 
        console.error(err); 
        this.isLoading = false; 
      }
    });
  }

  calculateGrandTotals() {
    this.totalBillSum = this.salesList.reduce((sum, s) => sum + (s.grandTotal || s.subTotal || 0), 0);
    this.totalReceivedSum = this.salesList.reduce((sum, s) => sum + (s.receivedAmount || 0), 0);
    this.totalDiscountSum = this.salesList.reduce((sum, s) => sum + (s.calcDiscount || 0), 0);
    this.totalProfitSum = this.salesList.reduce((sum, s) => sum + (s.calcProfit || 0), 0);
    this.totalQtySum = this.salesList.reduce((sum, s) => sum + (s.calcQty || 0), 0);
  }

  editSale(sale: any) { this.router.navigate(['sale/new-sale', sale.orderNo]); }

downloadExcel() {
  if (this.salesList.length === 0) {
    alert("Download karne ke liye koi record nahi hai.");
    return;
  }

  // 1. Excel ke Headers taiyar karein
  const headers = [
    "Invoice #",
    "Date",
    "Customer Name",
    "Quantity",
    "Total Cost (Pur)",
    "Total Bill",
    "Received Amount",
    "Discount",
    "Net Profit"
  ];

  // 2. Data rows banayein
  const rows = this.salesList.map(sale => [
    sale.orderNo,
    this.formatDateForExcel(sale.createdAt || sale.saleDate),
    sale.customerName || sale.customerRef?.name || 'Walk-in',
    sale.calcQty,
    (sale.purchaseTotal || 0),
    (sale.grandTotal || sale.subTotal || 0),
    (sale.receivedAmount || 0),
    (sale.calcDiscount || 0),
    (sale.calcProfit || 0)
  ]);

  // 3. Footer (Totals) row add karein taake excel mein bhi total nazar aaye
  const footerRow = [
    "TOTALS",
    "",
    `Records: ${this.salesList.length}`,
    this.totalQtySum,
    this.totalBillSum,
    this.totalReceivedSum,
    this.totalDiscountSum,
    this.totalProfitSum
  ];

  // 4. CSV string banayein (Comma Separated Values)
  // CSV Excel mein asani se open ho jati hai aur corrupt nahi hoti
  let csvContent = headers.join(",") + "\n";
  
  rows.forEach(rowArray => {
    // Comma se bachne ke liye data ko clean karein
    const row = rowArray.map(val => `"${val}"`).join(",");
    csvContent += row + "\n";
  });

  // Footer add karein
  csvContent += footerRow.map(val => `"${val}"`).join(",");

  // 5. Download Trigger karein
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  
  link.setAttribute("href", url);
  link.setAttribute("download", `Sales_Report_${this.startDate}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Helper function date format karne ke liye
private formatDateForExcel(date: any): string {
  if (!date) return '';
  const d = new Date(date);
  return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
}

  ngOnDestroy() { if (this.searchSubscription) this.searchSubscription.unsubscribe(); }
}