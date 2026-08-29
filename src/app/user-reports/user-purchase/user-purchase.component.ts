import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, take } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-user-purchase',
  templateUrl: './user-purchase.component.html'
})
export class UserPurchaseComponent implements OnInit, OnDestroy {
  purchasesList: any[] = [];         
  displayedPurchases: any[] = [];    
  itemsToDisplay: number = 50;

  private allCachedPurchases: any[] = []; 
  private lastCacheMeta = { startDate: '', endDate: '', userId: '' };

  users: any[] = [];
  isAdmin: boolean = false;
  isLoading: boolean = false;

  totalBillSum: number = 0;
  totalPaidSum: number = 0;
  totalPendingSum: number = 0; 
  totalAdvanceSum: number = 0; 

  searchTerm: string = '';
  startDate: string = '';
  endDate: string = '';
  selectedUserId: string = ''; 
  loggedInUserId: string = '';

  public searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(private genericService: GenericService, private authService: AuthService) { }

  ngOnInit(): void {
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    this.endDate = today.toISOString().split('T')[0];
    this.startDate = lastMonth.toISOString().split('T')[0];

    this.getLoggedInUser();
    
    // Debounce lagaya hai taake typing ke waqt baar baar API call na ho
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.onSearchChange();
    });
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
    this.genericService.getAll('users').subscribe({
      next: (res: any) => { this.users = res.data || res || []; }
    });
  }

  private processRawPurchases(rawData: any[]): any[] {
    return rawData.map((p: any) => {
      const bill = Number(p.subTotal) || 0;
      const paid = Number(p.paidAmount) || 0;
      const diff = paid - bill;

      let status = 'Paid';
      let statusClass = 'bg-success';

      if (diff > 0.5) { 
        status = 'Advance';
        statusClass = 'bg-info';
      } else if (diff < -0.5) {
        status = 'Pending';
        statusClass = 'bg-danger';
      }

      return {
        ...p,
        displaySupplier: p.supplierName || p.supplierRef?.name || p.supplierRef?.supplierName || 'Walk-in',
        displayTotalProducts: p.totalProducts || p.itemDetails?.length || p.purchaseDetail?.length || p.items?.length || 0,
        uiStatus: status,
        uiClass: statusClass
      };
    });
  }

  loadData() {
    const targetId = (this.isAdmin && this.selectedUserId) ? this.selectedUserId : this.loggedInUserId;
    
    this.isLoading = true;
    this.purchasesList = [];
    this.displayedPurchases = [];

    const paramsObj: any = { startDate: this.startDate, endDate: this.endDate, search: '' };

    this.genericService.getAllByUser('purchase', targetId, paramsObj).subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.allCachedPurchases = this.processRawPurchases(rawData);
        this.lastCacheMeta = { startDate: this.startDate, endDate: this.endDate, userId: targetId };
        
        this.purchasesList = [...this.allCachedPurchases];
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false;
      },
      error: (err) => { console.error(err); this.isLoading = false; }
    });
  }

  onSearchChange() {
    const currentSearch = this.searchTerm.trim();

    // AGAR SEARCH EMPTY HAI: Cache se data wapis le aao
    if (!currentSearch) {
      this.filterCacheLocally();
      return;
    }

    // AGAR SEARCH MEIN KUCH HAI: Server se search karo
    this.isLoading = true;
    const paramsObj = { 'invoiceNo[0]': currentSearch }; 

    this.genericService.getPaginatedWithQuery('purchase', 100, 1, paramsObj, 'desc').subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.purchasesList = this.processRawPurchases(rawData);
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false;
      },
      error: (err) => { console.error("Search Error:", err); this.isLoading = false; }
    });
  }

  private filterCacheLocally() {
    // Ye function cached data ko wapis screen par le aata hai
    if (this.allCachedPurchases.length > 0) {
      const start = new Date(this.startDate).getTime();
      const end = new Date(this.endDate).getTime();
      
      this.purchasesList = this.allCachedPurchases.filter(p => {
        const pDate = new Date(p.purchaseDate || p.createdAt).getTime();
        return pDate >= start && pDate <= (end + 86400000);
      });
    } else {
      // Agar cache bilkul khali hai to loadData call karein
      this.loadData();
      return;
    }
    
    this.resetPagination();
    this.calculateGrandTotals();
  }

  resetPagination() { 
    this.itemsToDisplay = 50; 
    this.updateDisplayedItems(); 
  }

  updateDisplayedItems() { 
    this.displayedPurchases = this.purchasesList.slice(0, this.itemsToDisplay); 
  }

  onScroll(event: any) {
    const el = event.target;
    if (el.scrollHeight - el.scrollTop <= el.clientHeight + 20) {
      if (this.itemsToDisplay < this.purchasesList.length) {
        this.itemsToDisplay += 50;
        this.updateDisplayedItems();
      }
    }
  }

  calculateGrandTotals() {
    this.totalBillSum = 0;
    this.totalPaidSum = 0;
    this.totalPendingSum = 0;
    this.totalAdvanceSum = 0;

    this.purchasesList.forEach(p => {
      const bill = Number(p.subTotal) || 0;
      const paid = Number(p.paidAmount) || 0;
      
      this.totalBillSum += bill;
      this.totalPaidSum += paid;

      const diff = paid - bill;
      if (diff > 0.5) {
        this.totalAdvanceSum += diff;
      } else if (diff < -0.5) {
        this.totalPendingSum += Math.abs(diff);
      }
    });
  }

  downloadExcel() {
    if (this.purchasesList.length === 0) return;
    const headers = ["Invoice #", "Date", "Supplier", "Items", "Grand Total", "Paid Amount", "Status"];
    const rows = this.purchasesList.map(p => [
      p.invoiceNo,
      new Date(p.purchaseDate || p.createdAt).toLocaleDateString(),
      p.displaySupplier,
      p.displayTotalProducts,
      p.subTotal,
      p.paidAmount,
      p.uiStatus
    ]);
    const footer = ["TOTALS", "", "", "", this.totalBillSum, this.totalPaidSum, `P: ${this.totalPendingSum}, A: ${this.totalAdvanceSum}`];

    let csvContent = headers.join(",") + "\n";
    rows.forEach(row => { csvContent += row.map(v => `"${v}"`).join(",") + "\n"; });
    csvContent += footer.map(v => `"${v}"`).join(",");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Purchase_Report.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  ngOnDestroy() { 
    if (this.searchSubscription) this.searchSubscription.unsubscribe(); 
  }
}