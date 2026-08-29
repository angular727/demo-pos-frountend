import { Component, OnInit, OnDestroy } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { forkJoin, Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, take } from 'rxjs/operators';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-out-of-stock-report',
  templateUrl: './out-of-stock-report.component.html'
})
export class OutOfStockReportComponent implements OnInit, OnDestroy {
  
  toPurchaseList: any[] = []; // Missing or Low Stock
  inStockList: any[] = [];    // Available products
  filteredProducts: any[] = []; // Current view list
  
  activeTab: 'purchase' | 'stock' = 'purchase';
  users: any[] = [];
  isLoading: boolean = false;
  isAdmin: boolean = false;
  loggedInUserId: string = '';
  selectedUserId: string = '';
  searchTerm: string = '';

  totalProducts: number = 0;
  countInStock: number = 0;
  countToPurchase: number = 0;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(private genericService: GenericService, private authService: AuthService) { }

  ngOnInit(): void {
    this.checkUserRole();
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => this.applySearch());
  }

  checkUserRole() {
    this.authService.getUserDetails().pipe(take(1)).subscribe((user: any) => {
      if (user) {
        this.loggedInUserId = user.id || user._id;
        this.isAdmin = user.role === 'admin' || user.isAdmin === true;
        if (this.isAdmin) this.loadAllUsers();
        this.runAnalysis();
      }
    });
  }

  loadAllUsers() {
    this.genericService.getAll('users').subscribe((res: any) => {
      this.users = res.data || res;
    });
  }

async runAnalysis() {
  this.isLoading = true;
  const targetId = (this.isAdmin && this.selectedUserId) ? this.selectedUserId : this.loggedInUserId;

  forkJoin({
    products: this.genericService.getAll(apiType.product),
    inventory: this.genericService.getPaginatedWithQueryByUserId('inventory', 100000, 1, targetId, {}, 'desc')
  }).subscribe({
    next: (res: any) => {
      const allMaster = Array.isArray(res.products) ? res.products : res.products.data || [];
      const userInventory = res.inventory?.data || res.inventory || [];

      const inventoryMap = new Map();
      // Store the whole inventory item in the map
      // userInventory.forEach((item: any) => inventoryMap.set(Number(item.productId), item));
      userInventory.forEach((item: any) => {
  const pid = Number(item.productId);
  if (inventoryMap.has(pid)) {
    // Agar product pehle se hai, to purani quantity mein naya batch plus karo
    let existing = inventoryMap.get(pid);
    existing.totalInventory = Number(existing.totalInventory) + Number(item.totalInventory);
  } else {
    // Agar pehli baar aya hai, to map mein add karo
    inventoryMap.set(pid, { ...item, totalInventory: Number(item.totalInventory) });
  }
});

      this.toPurchaseList = [];
      this.inStockList = [];

      allMaster.forEach((p: any) => {
        const invItem = inventoryMap.get(Number(p.productId));
        
        // Use 'totalInventory' from your JSON instead of 'quantity'
        const currentQty = invItem ? Number(invItem.totalInventory) : 0;
        const minRequired = Number(p.minStock || 0);

        // Create the combined object
        const productEntry = {
          ...p,
          totalInventory: currentQty, // This ensures {{prod.totalInventory}} works in HTML
          displayStatus: !invItem ? 'Missing' : (currentQty <= minRequired ? 'Low Stock' : 'In Stock'),
          badgeClass: !invItem ? 'bg-danger' : (currentQty <= minRequired ? 'bg-warning text-dark' : 'bg-success')
        };

        if (!invItem || currentQty <= minRequired) {
          this.toPurchaseList.push(productEntry);
        } else {
          this.inStockList.push(productEntry);
        }
      });

      this.totalProducts = allMaster.length;
      this.countToPurchase = this.toPurchaseList.length;
      this.countInStock = this.inStockList.length;

      this.applySearch();
      this.isLoading = false;
    },
    error: () => this.isLoading = false
  });
}

  switchTab(tab: 'purchase' | 'stock') {
    this.activeTab = tab;
    this.applySearch();
  }

  onSearchChange() { this.searchSubject.next(this.searchTerm); }

  applySearch() {
    const targetList = this.activeTab === 'purchase' ? this.toPurchaseList : this.inStockList;
    if (!this.searchTerm) {
      this.filteredProducts = [...targetList];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredProducts = targetList.filter(p => 
        p.name?.toLowerCase().includes(term) || p.productId?.toString().includes(term)
      );
    }
  }

  downloadExcel() {
    const dataToExport = this.activeTab === 'purchase' ? this.toPurchaseList : this.inStockList;
    const excelData = dataToExport.map(p => ({
      'PID': p.productId,
      'Name': p.name,
      'Barcode': p.barcode || 'N/A',
      'Status': p.displayStatus,
    }));
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `Report_${this.activeTab}_${new Date().getTime()}.xlsx`);
  }

  onUserChange() { this.runAnalysis(); }
  ngOnDestroy() { if (this.searchSubscription) this.searchSubscription.unsubscribe(); }
}