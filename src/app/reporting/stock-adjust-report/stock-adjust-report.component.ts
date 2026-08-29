import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // 1. HttpClient Import zaroori hai
import { GenericService } from 'src/app/services/utilities/generic.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserService } from 'src/app/services/utilities/user.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultDateRange(): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 6); // last 7 days including today
  return { startDate: formatDate(start), endDate: formatDate(end) };
}

@Component({
  selector: 'app-stock-adjust-report',
  templateUrl: './stock-adjust-report.component.html',
  styleUrls: ['./stock-adjust-report.component.scss']
})
export class StockAdjustReportComponent implements OnInit, OnDestroy {

  inventoryData: any[] = [];
  userList: any[] = [];
  selectedUserId: string = '';
  reportTotals: any = { totalQty: 0, totalCost: 0, plusQty: 0, plusCost: 0, minusQty: 0, minusCost: 0 };

  isLoading: boolean = false;
  isMoreLoading: boolean = false;
  hasMoreData: boolean = true;
  page: number = 1;
  pageSize: number = 20;
  filters: any = { productName: '', ...defaultDateRange() };

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  // 2. Constructor mein HttpClient shamil karein
  constructor(
    private genericService: GenericService, 
    private userService: UserService, 
    private authService: AuthService,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.authService.getUserId().subscribe(id => {
      this.selectedUserId = id;
      this.getReport();
    });
    this.userService.getUsers('users').subscribe(res => this.userList = res);
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500), distinctUntilChanged()).subscribe(() => this.resetAndFetch());
  }

  getReport(isLoadMore: boolean = false) {
    if (isLoadMore) this.isMoreLoading = true; else this.isLoading = true;
    this.genericService.getPaginatedWithQueryByUserId(
      'stock-adjustment-report', this.pageSize, this.page, this.selectedUserId, this.filters
    ).subscribe((res: any) => {
      if (isLoadMore) this.inventoryData = [...this.inventoryData, ...res.data];
      else this.inventoryData = res.data;
      this.reportTotals = res.totals || { totalQty: 0, totalCost: 0, plusQty: 0, plusCost: 0, minusQty: 0, minusCost: 0 };
      this.hasMoreData = res.data.length === this.pageSize;
      this.isLoading = false;
      this.isMoreLoading = false;
    });
  }

  onTableScroll(event: any) {
    const element = event.target;
    if (element.scrollHeight - element.scrollTop <= element.clientHeight + 20) {
      if (!this.isMoreLoading && this.hasMoreData) this.loadMore();
    }
  }

  // 3. FIXED EXPORT FUNCTION
exportToExcel() {
  const headings = [
    { header: 'Date', key: 'Date' }, { header: 'Product Name', key: 'Product Name' },
    { header: 'Batch No', key: 'Batch No' }, { header: 'Type', key: 'Type' },
    { header: 'Quantity', key: 'Quantity' }, { header: 'Unit Price', key: 'Unit Price' },
    { header: 'Total Cost', key: 'Total Cost' }, { header: 'Reason', key: 'Reason' }
  ];

  const payload = { ...this.filters, user: this.selectedUserId };

  this.genericService.create(apiType.stockadjusmentReportexcel, payload).subscribe((res: any) => {
    let dataToProcess = Array.isArray(res) ? res : (res && res.data ? res.data : null);
    if (!dataToProcess || dataToProcess.length === 0) { alert("No data found"); return; }

    const csvHeaders = headings.map(h => h.header).join(',');

    let csvRows = dataToProcess.map((item: any) => {
      return headings.map(h => {
        let val = item[h.header] || item[h.key] || '';
        
        // --- DATE FORMAT FIX ---
        if (h.header === 'Date' && val) {
          val = new Date(val).toLocaleDateString('en-GB').replace(/\//g, '-');
        }

        val = val.toString().replace(/"/g, '""').replace(/\n/g, ' ');
        return `"${val}"`;
      }).join(',');
    }).join('\r\n');

    // --- TOTALS ALIGNMENT FIX (Commas adjusted for columns) ---
    const t = this.reportTotals;
    const spacer = `\r\n`; 
    const plusRow = `\r\n"Total Plus (+)",,,,"${t.plusQty || 0}",,"${t.plusCost || 0}"`;
    const minusRow = `\r\n"Total Minus (-)",,,,"${t.minusQty || 0}",,"${t.minusCost || 0}"`;
    const netRow = `\r\n"NET GRAND TOTAL",,,,"${t.totalQty || 0}",,"${t.totalCost || 0}"`;

    const BOM = "\ufeff";
    const finalCSV = BOM + csvHeaders + '\r\n' + csvRows + spacer + plusRow + minusRow + netRow;

    const blob = new Blob([finalCSV], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Stock_Report_${new Date().getTime()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }, (err) => { alert("Export failed!"); });
}

  onUserChange() { this.resetAndFetch(); }
  onSearchChange() { this.searchSubject.next(this.filters.productName); }
  resetAndFetch() { this.page = 1; this.inventoryData = []; this.getReport(); }
  resetFilters() { this.filters = { productName: '', ...defaultDateRange() }; this.resetAndFetch(); }
  loadMore() { if (this.hasMoreData) { this.page++; this.getReport(true); } }
  ngOnDestroy() { if(this.searchSubscription) this.searchSubscription.unsubscribe(); }
}