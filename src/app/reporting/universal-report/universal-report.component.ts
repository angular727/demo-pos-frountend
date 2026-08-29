import { Component, OnInit } from '@angular/core';
import { take } from 'rxjs/operators';
import { UniversalReportService } from '../../services/universal-report.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-universal-report',
  templateUrl: './universal-report.component.html'
})
export class UniversalReportComponent implements OnInit {
  loading = false;
  loadingMore = false;
  hasMore = true;
  reportData: any[] = [];
  summary: any = { total: 0, count: 0, label: '' };
  totalRecords = 0;
downloadingExcel = false;
  // Admin/User selector ke liye
  loggedInUserId: string = '';
  isAdmin: boolean = false;
  users: any[] = [];

  // Har report type ke apnay column options
  columnsByType: any = {
    inventory: [
      { id: 'productName', label: 'Product Name', selected: true },
      { id: 'batchNumber', label: 'Batch No', selected: true },
      { id: 'stockQty', label: 'Stock Qty', selected: true },
      { id: 'unitPrice', label: 'Unit Price', selected: true },
      { id: 'salePrice', label: 'Sale Price', selected: true },
      { id: 'totalValue', label: 'Total Value', selected: true },
      { id: 'expiryDate', label: 'Expiry', selected: false },
      { id: 'place', label: 'Place', selected: false }
    ],
    stock: [
      { id: 'productName', label: 'Product Name', selected: true },
      { id: 'stockQty', label: 'Stock Qty', selected: true },
      { id: 'unitPrice', label: 'Unit Price', selected: true },
      { id: 'salePrice', label: 'Sale Price', selected: true },
      { id: 'totalValue', label: 'Total Value', selected: true }
    ],
    sale: [
      { id: 'invoiceNo', label: 'Invoice No', selected: true },
      { id: 'date', label: 'Date', selected: true },
      { id: 'customerName', label: 'Customer Name', selected: true },
      { id: 'qty', label: 'Qty', selected: true },
      { id: 'costTotal', label: 'Cost Total', selected: true },
      { id: 'grandTotal', label: 'Grand Total', selected: true },
      { id: 'received', label: 'Received', selected: true },
      { id: 'discount', label: 'Discount', selected: true },
      { id: 'netProfit', label: 'Net Profit', selected: true }
    ],
    purchase: [
      { id: 'invoiceNo', label: 'Invoice No', selected: true },
      { id: 'date', label: 'Date', selected: true },
      { id: 'supplierName', label: 'Supplier', selected: true },
      { id: 'products', label: 'Products', selected: true },
      { id: 'grandTotal', label: 'Grand Total', selected: true },
      { id: 'paidAmount', label: 'Paid Amount', selected: true },
      { id: 'remaining', label: 'Remaining', selected: false }
    ]
  };

  filters: any = {
    reportType: 'sale',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    page: 1,
    limit: 25,
    userId: '' ,
    search: ''  
  };

  constructor(
    private reportService: UniversalReportService,
    private authService: AuthService,private genericService: GenericService,
  ) {}

ngOnInit() {
  // 1. Pehle users load karo bina kisi condition ke (Debug ke liye)
  this.getUsersList();
  // 2. Phir logged in user ki details lo
  this.getLoggedInUser();
}

getLoggedInUser() {
  this.authService.getUserDetails().pipe(take(1)).subscribe((user: any) => {
    if (user) {
      console.log('User Auth Data:', user);
      this.loggedInUserId = user.id || user._id;
      this.isAdmin = user.admin === true || user.admin === 1 || user.admin === 'true';
      
      // Default filter current user par rakho
      if (!this.filters.userId) {
        this.filters.userId = this.loggedInUserId;
      }

      this.loadReport();
    }
  });
}

getUsersList() {
  console.log('Calling getUsersList API...');
  this.genericService.getAll('users').subscribe({ 
    next: (res: any) => {
      // Check karein ke data kis format mein hai
      console.log('Users Response:', res);
      this.users = res.data || res || [];
    },
    error: (err) => {
      console.error('Users API Error:', err);
    }
  });
}
  // Jab admin dropdown se user change kare
  onUserChange() {
    this.filters.page = 1;
    this.loadReport();
  }

  get allColumns() {
    return this.columnsByType[this.filters.reportType] || [];
  }

  get selectedCols() {
    return this.allColumns.filter((c: any) => c.selected);
  }

  onReportTypeChange() {
    this.filters.page = 1;
    this.loadReport();
  }

  getValue(row: any, colId: string): any {
    if (!row) return '-';
    let val = row[colId];
    if (val === undefined || val === null) return '-';

    // Date format
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
      return new Date(val).toLocaleDateString('en-GB');
    }

    // Number ko 2 decimal points tak round karna (.12 wala fix)
if (typeof val === 'number') {
  return val % 1 === 0 ? val.toString() : val.toFixed(2);
}

    return val;
  }

  getColumnTotal(colId: string): any {
    const key = 'total' + colId.charAt(0).toUpperCase() + colId.slice(1);
    const val = this.summary ? this.summary[key] : undefined;
    if (val === undefined || val === null) return null;
    return typeof val === 'number' ? (val % 1 === 0 ? val.toString() : val.toFixed(2)) : val;
  }

loadReport(append: boolean = false) {
  if (append) {
    if (this.loadingMore || !this.hasMore) return;
    this.loadingMore = true;
  } else {
    this.filters.page = 1;
    this.hasMore = true;
    this.reportData = [];
    this.loading = true;
  }

  const colIds = this.selectedCols.map((c: any) => c.id);

  // Variable ka naam 'userId' hi rakhein jo filters mein hai
  const params = {
    reportType: this.filters.reportType,
    startDate: this.filters.startDate,
    endDate: this.filters.endDate,
    page: this.filters.page,
    limit: this.filters.limit,
    userId: this.filters.userId || this.loggedInUserId,
    search: this.filters.search,
    columns: colIds,
  };

  this.reportService.getReport(params).subscribe({
    next: (res: any) => {
      const rows = res.data || [];
      this.reportData = append ? [...this.reportData, ...rows] : rows;
      this.hasMore = rows.length === this.filters.limit;
      this.totalRecords = res.total || 0;
      this.summary = res.summary || { total: 0, count: 0, label: '' };
      this.loading = false;
      this.loadingMore = false;
    },
    error: (err) => {
      console.error('Report Load Error:', err);
      this.loading = false;
      this.loadingMore = false;
    }
  });
}

onTableScroll(event: Event) {
  const el = event.target as HTMLElement;
  const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 100;
  if (nearBottom && this.hasMore && !this.loading && !this.loadingMore) {
    this.filters.page += 1;
    this.loadReport(true);
  }
}

downloadExcel() {
  this.downloadingExcel = true;   // START
  const colIds = this.selectedCols.map((c: any) => c.id);
  this.reportService.exportToExcel({ ...this.filters, columns: colIds }).subscribe({
    next: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.filters.reportType}-report-${this.filters.startDate}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      this.downloadingExcel = false;   // STOP
    },
    error: (err) => {
      console.error('Excel download error:', err);
      this.downloadingExcel = false;   // STOP on error
    }
  });
}

  clearSearch() {
  this.filters.search = '';
  this.loadReport();
}
}