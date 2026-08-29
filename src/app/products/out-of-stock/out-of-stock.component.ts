import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-out-of-stock',
  templateUrl: './out-of-stock.component.html'
})
export class OutOfStockComponent implements OnInit {
  apiEndpoint = apiType.inventory;
  outOfStockList: any[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;

  // Range Variables
  minStock: number = 0;
  maxStock: number = 0;
  currentStatus: string = 'zero'; // Default zero rakha hai

  constructor(private genericService: GenericService) { }

  ngOnInit(): void {
    this.getOutOfStockProducts();
  }

  // API call with dynamic range
  getOutOfStockProducts() {
    this.isLoading = true;
    
    // Base URL
    let url = `${this.apiEndpoint}/stock-status/300000/1/desc?stockStatus=${this.currentStatus}`;

    // Agar status 'range' hai to min/max add karo
    if (this.currentStatus === 'range') {
      url = `${this.apiEndpoint}/stock-status/300000/1/desc?minStock=${this.minStock}&maxStock=${this.maxStock}`;
    }

    this.genericService.getAll(url).subscribe({
      next: (res: any) => {
        const rawData = res.data || [];
        // Deduplicate using product ID
        this.outOfStockList = [...new Map(rawData.map(item => [item.product?._id, item])).values()];
        this.isLoading = false;
      },
      error: (err) => {
        console.error("API Error", err);
        this.isLoading = false;
      }
    });
  }

  // Quick filters (Zero, Low, etc.)
  applyStatusFilter(status: string) {
    this.currentStatus = status;
    if (status === 'zero') {
      this.minStock = 0;
      this.maxStock = 0;
    } else if (status === 'low') {
      this.minStock = 1;
      this.maxStock = 10;
    }
    this.getOutOfStockProducts();
  }

  get filteredList() {
    if (!this.searchTerm) return this.outOfStockList;
    const search = this.searchTerm.toLowerCase();
    return this.outOfStockList.filter(item => 
      item.productName?.toLowerCase().includes(search) || 
      item.product?.ProductsNameurdu?.includes(search) ||
      item.product?.productId?.toString().includes(search) ||
      item.product?.barcode?.includes(search)
    );
  }

  downloadExcel() {
    const excelData = this.filteredList.map(item => ({
      'ID': item.product?.productId,
      'Urdu Name': item.product?.ProductsNameurdu,
      'English Name': item.productName,
      'Barcode': item.product?.barcode,
      'Stock': item.totalUnits
    }));
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock Report');
    XLSX.writeFile(workbook, `Stock_Report_${this.currentStatus}.xlsx`);
  }
}