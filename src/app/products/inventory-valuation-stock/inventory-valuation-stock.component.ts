import { Component, OnInit } from '@angular/core';
import { UniversalReportService } from '../../services/universal-report.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-inventory-valuation-stock',
  templateUrl: './inventory-valuation-stock.component.html'
})
export class InventoryValuationStockComponent implements OnInit {

  pagedData: any[] = [];
  totalRecords = 0;
  isLoading = false;
  isLoadingMore = false;
  downloadingExcel = false;

  searchTerm = '';
  startDate = '';
  endDate = '';

  currentPage = 1;
  pageSize = 50;
  totalPages = 1;

  users: any[] = [];
  selectedUserId = '';
  loggedInUserId = '';

  summary: any = {
    totalPurchase: 0,
    totalSold: 0,
    totalAvailable: 0,
    totalCostValue: 0,
    totalSaleValue: 0,
    totalProfit: 0
  };

  // Backend ko sab columns bhejni hain (fixed set, is report ke liye)
  private allColumns = [
    'productId', 'productName', 'batchNumber',
    // 'totalUnits', 'stockQty', 'soldQty',
    'batchCount', 'totalUnits', 'stockQty', 'soldQty',
    'unitPrice', 'salePrice', 'buyValue', 'saleValue', 'profit',
    'date'
  ];

  constructor(
    private reportService: UniversalReportService,
    private genericService: GenericService,
    private authService: AuthService
  ) { }

  // ngOnInit(): void {
  //   const today = new Date();
  //   const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  //   this.startDate = firstDay.toISOString().split('T')[0];
  //   this.endDate = today.toISOString().split('T')[0];

  //   this.getUsersList();
  //   this.getLoggedInUser();
  // }
ngOnInit(): void {
    // Date filter khali rakho — by default SAARA current stock dikhna chahiye
    this.startDate = '';
    this.endDate = '';

    this.getUsersList();
    this.getLoggedInUser();
  }
  getLoggedInUser() {
    this.authService.getUserDetails().pipe(take(1)).subscribe((user: any) => {
      if (user) {
        this.loggedInUserId = user.id || user._id;
        if (!this.selectedUserId) {
          this.selectedUserId = this.loggedInUserId;
        }
        this.loadReport();
      }
    });
  }

  getUsersList() {
    this.genericService.getAll('users').subscribe({
      next: (res: any) => {
        this.users = res.data || res || [];
      },
      error: (err) => console.error('Users API Error:', err)
    });
  }

  onUserChange() {
    this.currentPage = 1;
    this.loadReport();
  }

  applyFilter() {
    this.currentPage = 1;
    this.loadReport();
  }

  // append=false: filter/user change ya initial load -> list replace hoti hai
  // append=true: scroll se agla batch aata hai -> list ke end mein add hota hai
  loadReport(append: boolean = false) {
    if (append) {
      this.isLoadingMore = true;
    } else {
      this.isLoading = true;
    }

    const params = {
      reportType: 'stockValuation',
      startDate: this.startDate,
      endDate: this.endDate,
      page: this.currentPage,
      limit: this.pageSize,
      userId: this.selectedUserId || this.loggedInUserId,
      search: this.searchTerm,
      columns: this.allColumns
    };

    this.reportService.getReport(params).subscribe({
      next: (res: any) => {
        const newData = res.data || [];
        this.pagedData = append ? [...this.pagedData, ...newData] : newData;
        this.totalRecords = res.total || 0;
        this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

        const s = res.summary || {};
        this.summary = {
          totalPurchase: s.totalPurchase || 0,
          totalSold: s.totalSold || 0,
          totalAvailable: s.totalAvailable || 0,
          totalCostValue: s.totalCostValue || 0,
          totalSaleValue: s.totalSaleValue || 0,
          totalProfit: s.totalProfit || 0
        };

        this.isLoading = false;
        this.isLoadingMore = false;
      },
      error: (err) => {
        console.error('Stock Valuation Report Error:', err);
        this.isLoading = false;
        this.isLoadingMore = false;
      }
    });
  }

  // Table container ke scroll par lagta hai. Neeche ke qareeb pohanchte hi
  // agla page load karke pagedData mein append kar deta hai (Next/Previous
  // buttons ki jagah).
  onTableScroll(event: Event) {
    const el = event.target as HTMLElement;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 100;

    if (nearBottom && !this.isLoadingMore && !this.isLoading && this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadReport(true);
    }
  }

  downloadExcel() {
    this.downloadingExcel = true;
    const filters = {
      reportType: 'stockValuation',
      startDate: this.startDate,
      endDate: this.endDate,
      userId: this.selectedUserId || this.loggedInUserId,
      search: this.searchTerm,
      columns: this.allColumns
    };

    this.reportService.exportToExcel(filters).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Stock_Valuation_Report_${this.endDate}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.downloadingExcel = false;
      },
      error: (err) => {
        console.error('Excel download error:', err);
        this.downloadingExcel = false;
      }
    });
  }

}