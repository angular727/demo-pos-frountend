import { Component, OnInit, OnDestroy } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, take } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-user-inventory',
  templateUrl: './user-inventory.component.html'
})
export class UserInventoryComponent implements OnInit, OnDestroy {

  inventoryItems: any[] = [];     
  displayedInventory: any[] = [];  
  itemsToDisplay: number = 50;
  

  private allCachedInventory: any[] = []; 
  private lastCacheMeta = { startDate: '', endDate: '', userId: '' };

  users: any[] = [];
  isAdmin: boolean = false;
  isLoading: boolean = false;

  totalStockSum: number = 0;
  totalValueSum: number = 0;


  searchTerm: string = '';
  startDate: string = '';
  endDate: string = '';
  selectedUserId: string = ''; 
  loggedInUserId: string = '';

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(private genericService: GenericService, private authService: AuthService) { }

// ... baaki imports aur variables same rahenge ...

ngOnInit(): void {
  // Dates calculation
  const todayDate = new Date();
  const lastMonthDate = new Date();
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

  this.endDate = todayDate.toISOString().split('T')[0];    
  this.startDate = lastMonthDate.toISOString().split('T')[0]; 

  this.getLoggedInUser();

  this.searchSubscription = this.searchSubject.pipe(
    debounceTime(500),
    distinctUntilChanged()
  ).subscribe(() => {
    this.onSearchChange();
  });
}

// ... baaki saare functions (loadData, onSearchChange, etc.) same rahenge ...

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

  // --- Main Loader (Dates & Cache) ---
  loadData() {
    const targetId = (this.isAdmin && this.selectedUserId) ? this.selectedUserId : this.loggedInUserId;

    // Cache Check
    const isSameUser = this.lastCacheMeta.userId === targetId;
    const isWithinRange = this.startDate >= this.lastCacheMeta.startDate && this.endDate <= this.lastCacheMeta.endDate;

    if (this.allCachedInventory.length > 0 && isSameUser && isWithinRange && !this.searchTerm.trim()) {
      this.filterCacheLocally();
      return;
    }

    this.isLoading = true;
    this.inventoryItems = [];
    this.displayedInventory = [];

    const paramsObj: any = { startDate: this.startDate, endDate: this.endDate, search: '' };

    this.genericService.getAllByUser('inventory', targetId, paramsObj).subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.allCachedInventory = [...rawData];
        this.lastCacheMeta = { startDate: this.startDate, endDate: this.endDate, userId: targetId };
        
        this.inventoryItems = [...this.allCachedInventory];
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false;
      },
      error: (err) => { console.error(err); this.isLoading = false; }
    });
  }

  // --- Search Logic (Same as Sales: Server Side) ---
  onSearchChange() {
    const currentSearch = this.searchTerm.trim();
    if (!currentSearch) {
      this.loadData();
      return;
    }

    this.isLoading = true;
    // Backend search params (usually product name or batch)
    const paramsObj = { 'productName[0]': currentSearch , user: this.selectedUserId || this.loggedInUserId }; 

    this.genericService.getPaginatedWithQuery('inventory', 100, 1, paramsObj, 'desc').subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        this.inventoryItems = [...rawData];
        this.resetPagination();
        this.calculateGrandTotals();
        this.isLoading = false;
      },
      error: (err) => { console.error("Search Error:", err); this.isLoading = false; }
    });
  }

  private filterCacheLocally() {
    const start = new Date(this.startDate).getTime();
    const end = new Date(this.endDate).getTime();
    this.inventoryItems = this.allCachedInventory.filter(item => {
      const itemDate = new Date(item.createdAt || item.updatedAt).getTime();
      return itemDate >= start && itemDate <= (end + 86400000);
    });
    this.resetPagination();
    this.calculateGrandTotals();
  }

  // --- Pagination & Totals ---
  resetPagination() {
    this.itemsToDisplay = 50;
    this.updateDisplayedItems();
  }

  updateDisplayedItems() {
    this.displayedInventory = this.inventoryItems.slice(0, this.itemsToDisplay);
  }

  onScroll(event: any) {
    const el = event.target;
    if (el.scrollHeight - el.scrollTop <= el.clientHeight + 20) {
      if (this.itemsToDisplay < this.inventoryItems.length) {
        this.itemsToDisplay += 50;
        this.updateDisplayedItems();
      }
    }
  }

  // calculateGrandTotals() {
  //   this.totalStockSum = this.inventoryItems.reduce((sum, item) => sum + (Number(item.totalInventory) || 0), 0);
  //   this.totalValueSum = this.inventoryItems.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);
  // }
  calculateGrandTotals() {
  this.totalStockSum = this.inventoryItems.reduce((sum, item) => sum + (Number(item.totalInventory) || 0), 0);
  
  // item.totalPrice ki bajaye khud calculate karein
  this.totalValueSum = this.inventoryItems.reduce((sum, item) => 
    sum + ((Number(item.totalInventory) || 0) * (Number(item.unitPrice) || 0)), 0);
}

  // --- Frontend Excel Download ---
  downloadExcel() {
    if (this.inventoryItems.length === 0) return;
    const headers = ["Product Name", "Batch #", "Stock", "Purchase Price", "Sale Price", "Total Value"];
    const rows = this.inventoryItems.map(item => [
      item.productName, item.batchNumber, item.totalInventory, item.unitPrice, item.salePrice, 
      // item.totalPrice
      (item.totalInventory * item.unitPrice) 
    ]);
    const footer = ["TOTALS", "", this.totalStockSum, "", "", this.totalValueSum];

    let csvContent = headers.join(",") + "\n";
    rows.forEach(row => { csvContent += row.map(v => `"${v}"`).join(",") + "\n"; });
    csvContent += footer.map(v => `"${v}"`).join(",");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Inventory_Report_${this.startDate}.csv`;
    link.click();
  }

  ngOnDestroy() { if (this.searchSubscription) this.searchSubscription.unsubscribe(); }
}