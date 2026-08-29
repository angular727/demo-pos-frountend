import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

interface InventoryLocation {
  name: string;
  quantity: number;
}

interface InventoryItem {
  _id?: string; // Added _id property
  inventoryNo: string;
  batchNumber: string;
  productName: string;
  totalInventory: number;
  expiryDate: Date;
  locations: InventoryLocation[];
  unallocatedQuantity?: number;
}

@Component({
  selector: 'app-stock-location',
  templateUrl: './stock-location.component.html',
  styleUrls: ['./stock-location.component.scss']
})
export class StockLocationComponent implements OnInit {
  data: InventoryItem[] = [];
  filteredData: InventoryItem[] = [];
  paginatedData: InventoryItem[] = [];
  locationFilter = new FormControl('');
  searchFilters = {
    inventoryNo: new FormControl(''),
    batchNumber: new FormControl(''),
    productName: new FormControl(''),
    totalInventory: new FormControl(''),
    expiryDate: new FormControl(''),
    locations: new FormControl('')
  };
  uniqueLocations: string[] = [];
  isLoading = true;
  currentPage: number = 1;
  itemsPerPage: number = 50;
  totalPages: number = 1;
  pageNumbers: number[] = [];
  
  constructor(private genericService: GenericService , private popupService:PopupService) {}
  
  ngOnInit(): void {
    this.loadInventoryData();
    
    // Subscribe to changes in the location filter
    this.locationFilter.valueChanges.subscribe(value => {
      this.currentPage = 1; // Reset to first page on filter change
      this.applyFilters();
    });

    // Subscribe to changes in search filters
    Object.values(this.searchFilters).forEach(control => {
      control.valueChanges.subscribe(() => {
        this.currentPage = 1; // Reset to first page on search change
        this.applyFilters();
      });
    });
  }

  loadInventoryData(): void {
    this.isLoading = true;
    this.genericService.getAll('inventory').subscribe({
      next: (res: any) => {
        this.processInventoryData(res);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading inventory data', err);
        this.isLoading = false;
      }
    });
  }

  processInventoryData(data: any[]): void {
    this.data = data.map((item: any) => {
      // Calculate total quantity in locations
      const totalLocationQuantity = item.locations.reduce(
        (sum: number, loc: any) => sum + (loc.quantity || 0),
        0
      );
      
      // Calculate unallocated quantity
      const unallocatedQuantity = item.totalInventory - totalLocationQuantity;
      
      // Extract unique locations for the filter
      item.locations.forEach((loc: InventoryLocation) => {
        if (!this.uniqueLocations.includes(loc.name)) {
          this.uniqueLocations.push(loc.name);
        }
      });
      
      return {
        _id: item._id, // Preserve the _id field
        inventoryNo: String(item.inventoryNo),
        batchNumber: item.batchNumber,
        productName: item.productName,
        totalInventory: item.totalInventory,
        expiryDate: new Date(item.expiryDate),
        locations: item.locations.map((loc: any) => ({
          name: loc.name,
          quantity: loc.quantity
        })),
        unallocatedQuantity: unallocatedQuantity > 0 ? unallocatedQuantity : 0
      };
    });
    
    // Sort unique locations alphabetically
    this.uniqueLocations.sort();
    
    // Add "Unallocated" to locations filter if any items have unallocated inventory
    if (this.data.some(item => item.unallocatedQuantity > 0) && 
        !this.uniqueLocations.includes('Unallocated')) {
      this.uniqueLocations.push('Unallocated');
    }
    
    this.filteredData = [...this.data];
    this.updatePagination();
  }

  applyFilters(): void {
    let filtered = [...this.data];

    // Apply location filter
    const locationName = this.locationFilter.value;
    if (locationName) {
      filtered = filtered.filter(item => {
        const hasLocation = item.locations.some(loc => 
          loc.name.toLowerCase() === locationName.toLowerCase()
        );
        const hasUnallocated = locationName.toLowerCase() === 'unallocated' && 
                              item.unallocatedQuantity > 0;
        return hasLocation || hasUnallocated;
      });
    }

    // Apply search filters
    const searchValues = {
      inventoryNo: this.searchFilters.inventoryNo.value?.toLowerCase() || '',
      batchNumber: this.searchFilters.batchNumber.value?.toLowerCase() || '',
      productName: this.searchFilters.productName.value?.toLowerCase() || '',
      totalInventory: this.searchFilters.totalInventory.value?.toLowerCase() || '',
      expiryDate: this.searchFilters.expiryDate.value?.toLowerCase() || '',
      locations: this.searchFilters.locations.value?.toLowerCase() || ''
    };

    this.filteredData = filtered.filter(item => {
      const expiryDateStr = item.expiryDate.toISOString().split('T')[0].toLowerCase();
      const locationsStr = item.locations.map(loc => loc.name.toLowerCase()).join(' ');

      return (
        item.inventoryNo.toLowerCase().includes(searchValues.inventoryNo) &&
        item.batchNumber.toLowerCase().includes(searchValues.batchNumber) &&
        item.productName.toLowerCase().includes(searchValues.productName) &&
        item.totalInventory.toString().includes(searchValues.totalInventory) &&
        expiryDateStr.includes(searchValues.expiryDate) &&
        locationsStr.includes(searchValues.locations)
      );
    });

    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedData = this.filteredData.slice(startIndex, endIndex);
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getExpiryStatus(date: Date): string {
    const expiryDate = new Date(date);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return 'expired';
    } else if (diffDays <= 30) {
      return 'expiring-soon';
    } else {
      return 'valid';
    }
  }

  resetFilter(): void {
    this.locationFilter.setValue('');
    Object.values(this.searchFilters).forEach(control => control.setValue(''));
    this.currentPage = 1;
    this.applyFilters();
  }

  onEdit(item): void {
    // Implement edit functionality here
    console.log('Edit item:', item._id);
    this.popupService.openModal(TriggerNames.stockShift, item, 'Stock Shift')
      .subscribe({
        next:(data)=>{
    
        }
      })
  }
}