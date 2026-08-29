import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InventoryDbService } from 'src/app/services/simple-indexDB.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-offline-data-sync',
  templateUrl: './offline-data-sync.component.html',
  styleUrls: ['./offline-data-sync.component.scss']
})
export class OfflineDataSyncComponent implements OnInit {
  pendingData: any[] = [];
  isSyncing: boolean = false;
  
  searchTerm: string = '';
  startDate: string = '';
  endDate: string = '';
  sortOrder: 'asc' | 'desc' = 'desc';
  selectedSale: any = null;

  constructor(
    private indexedDBService: InventoryDbService,
    private genericService: GenericService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.loadPendingRecords();
  }

  async loadPendingRecords() {
    this.pendingData = await this.indexedDBService.getPendingSales() || [];
  }

  get filteredData() {
    let data = [...this.pendingData];
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      data = data.filter(item => 
        item.orderNo.toLowerCase().includes(term) || 
        (item.errorMessage && item.errorMessage.toLowerCase().includes(term))
      );
    }
    if (this.startDate) {
      data = data.filter(item => new Date(item.createdAt).setHours(0,0,0,0) >= new Date(this.startDate).setHours(0,0,0,0));
    }
    if (this.endDate) {
      data = data.filter(item => new Date(item.createdAt).setHours(0,0,0,0) <= new Date(this.endDate).setHours(0,0,0,0));
    }
    data.sort((a, b) => {
      const d1 = new Date(a.createdAt).getTime();
      const d2 = new Date(b.createdAt).getTime();
      return this.sortOrder === 'desc' ? d2 - d1 : d1 - d2;
    });
    return data;
  }

  // --- CORE SYNC LOGIC: Fixed Duplicates & Fixed Batches ---
// --- CORE SYNC LOGIC: Fixed Duplicates & Fixed Batches ---
  async fixAndSync(sale: any) {
    if (sale.isProcessing) return;
    sale.isProcessing = true;
    
    try {
      // 1. FRESH STOCK LOGIC (FIFO)
      const updatedSaleDetail = [];
      for (let item of sale.saleDetail) {
        const pId = item.productId || item.productRef?._id || item.productRef;
        const freshStocks = await this.indexedDBService.getStocksByProductId(pId);

        if (!freshStocks || freshStocks.length === 0) {
          throw new Error(`Stock empty for ${item.productName || 'Product'}`);
        }

        let qtyNeeded = item.saleQuantity;
        const newBatches = [];

        for (let batch of freshStocks) {
          if (qtyNeeded <= 0) break;
          const available = batch.totalInventory || 0;
          const take = Math.min(qtyNeeded, available);
          if (take > 0) {
            newBatches.push({ 
              ...batch, 
              deductedQuantity: take, 
              totalPrice: (item.salePrice * take) 
            });
            qtyNeeded -= take;
          }
        }

        if (qtyNeeded > 0) throw new Error(`Stock kam hai: ${item.productName}. Mazeed ${qtyNeeded} chahiye.`);

        updatedSaleDetail.push({ 
          ...item, 
          batchDetails: newBatches, 
          batchNumber: newBatches[0].batchNumber 
        });
      }

      sale.saleDetail = updatedSaleDetail;

      // 2. SERVER SYNC
      await this.sendToServer(sale);
      
    } catch (err: any) {
      // --- FIXED ERROR EXTRACTION ---
      // Screenshot ke mutabiq error 'err.error.error' mein aa raha hai
      const serverErrorBody = err.error?.error || "";
      const serverMsg = err.error?.message || "";
      const fullErrorText = (serverMsg + " " + serverErrorBody + " " + (err.message || "")).toLowerCase();
      
      console.log("Full Error Detected:", fullErrorText);

      // --- FIXED DUPLICATE DETECTION ---
      // Status 409 ho ya error text mein "duplicate" ya "E11000" (Mongo code) ho
      if (err.status === 409 || fullErrorText.includes('duplicate') || fullErrorText.includes('e11000')) {
        console.warn(`Duplicate found. Renaming ${sale.orderNo}...`);
        
        const oldOrderNo = sale.orderNo;
        // Behtar renaming logic
        const baseNo = oldOrderNo.includes('-R') ? oldOrderNo.split('-R')[0] : oldOrderNo;
        const newOrderNo = `${baseNo}-R${Math.floor(100 + Math.random() * 900)}`;

        // DB mein update karein
        await this.indexedDBService.updateOrderNumber(oldOrderNo, newOrderNo);
        sale.orderNo = newOrderNo;
        delete sale._id; // New creation ke liye ID urrana zaroori hai

        try {
          await this.sendToServer(sale);
        } catch (secondErr: any) {
          await this.indexedDBService.markSaleAsFailed(sale.orderNo, this.formatError(secondErr));
        }
      } else {
        // Kisi aur error ki surat mein pura message save karein
        await this.indexedDBService.markSaleAsFailed(sale.orderNo, this.formatError(err));
      }
    } finally {
      sale.isProcessing = false;
      this.loadPendingRecords();
    }
  }

  // --- FIXED ERROR FORMATTING ---
  private formatError(err: any): string {
    if (err.status === 0) return "Network Error: Server unreachable.";
    
    // Server se aane wala asli error object pakrain (Jo aapne screenshot mein dikhaya)
    const mainMessage = err.error?.message || "Sale processing failed";
    const technicalError = err.error?.error || err.message || "";

    // Agar duplicate hai to asaan alfaz mein dikhayein, warna technical error bhi saath jor dein
    if (technicalError.toLowerCase().includes('duplicate')) {
      return "Order Number already exists on server.";
    }

    // Pura error return karein taaky IndexedDB mein complete save ho
    return technicalError ? `${mainMessage}: ${technicalError}` : mainMessage;
  }

  async sendToServer(saleData: any) {
    let cleanData = JSON.parse(JSON.stringify(saleData));
    
    if (cleanData.saleDetail) {
      const flattened = [];
      for (const item of cleanData.saleDetail) {
        if (item.batchDetails && Array.isArray(item.batchDetails)) {
          for (const b of item.batchDetails) {
            flattened.push({
              ...item,
              batchDetails: b,
              batchNumber: b.batchNumber,
              saleQuantity: b.deductedQuantity || b.saleQuantity,
              purchasePrice: b.unitPrice || item.purchasePrice || item.unitPrice,
              totalPrice: b.totalPrice || (item.salePrice * (b.deductedQuantity || b.saleQuantity))
            });
          }
        } else {
          flattened.push(item);
        }
      }
      cleanData.saleDetail = flattened;
    }

    const keysToDelete = ['syncStatus', 'errorMessage', 'localAction', 'isProcessing'];
    keysToDelete.forEach(key => delete cleanData[key]);

    const res = await this.genericService.create(apiType.sale, cleanData).toPromise();
    if (res) {
      await this.indexedDBService.markSaleAsSynced(saleData.orderNo, res);
    }
  }

  async syncAll() {
    this.isSyncing = true;
    for (let sale of this.filteredData) {
      await this.fixAndSync(sale);
    }
    this.isSyncing = false;
  }

  async deleteRecord(orderNo: string) {
    if (confirm("Are you sure? This will delete the local record.")) {
      await this.indexedDBService.deleteSale(orderNo);
      this.loadPendingRecords();
    }
  }

  resetFilters() {
    this.searchTerm = ''; this.startDate = ''; this.endDate = ''; this.sortOrder = 'desc';
  }

  openModal(content: TemplateRef<any>, sale: any) {
    this.selectedSale = JSON.parse(JSON.stringify(sale));
    this.modalService.open(content, { size: 'lg', centered: true });
  }
}