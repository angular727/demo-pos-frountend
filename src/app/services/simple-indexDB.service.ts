import { Injectable } from '@angular/core';
import { openDB, IDBPDatabase, DBSchema } from 'idb';

interface InventoryDB extends DBSchema {
  inventory: {
    key: number;
    value: InventoryItem;
    indexes: {
      'by-productId': number;
      'by-productName': string;
      'by-batchNumber': string;
      'by-barcode': string;
      'by-expiryDate': string;
      'by-place': string;
      'by-totalInventory': number;
      'by-description': string;
      'by-stockBarCode': string;
    };
  };
  sales: {
    key: string;
    value: SaleItem;
    indexes: {
      'by-orderNo': string;
      'by-saleDate': string;
      'by-customerRef': string;
      'by-paymentStatus': string;
      'by-syncStatus': 'synced' | 'pending' | 'failed';
    };
  };
}

interface SaleFilters {
  orderNo?: string;
  customerRef?: string;
  paymentStatus?: string;
  saleDate?: {
    $gte?: string | Date;
    $lte?: string | Date;
  };
  [key: string]: any;
}

export interface SaleItem {
  _id?: string;
  orderNo: string;
  saleDate: string;
  saleDetail: Array<any>; // Simplified for brevity
  customerRef?: string;
  customerName?: string;
  customerPhone?: string;
  localAction: 'create' | 'update' | 'delete'; 
originalOrderNo?: string;
  totalQuantity: number;
  subTotal: number;
  totalDiscount: number;
  grandTotal: number;
  receivedAmount: number;
  remainingAmount: number;

  paymentMethod?: string;
  paymentStatus: string;
  orderStatus: string;

  walkingCustomer: boolean;
  withImage: boolean;
  onlineOrder: boolean;

  notes?: string;
  description?: string;

  syncStatus: 'pending' | 'synced' | 'failed';
  syncAttempts: number;
  lastSyncAttempt?: string;
  errorMessage?: string;

  createdAt: string;
  updatedAt: string;
  [key: string]: any; // Allow extra fields from server
}

export interface InventoryItem {
  inventoryNo: number;
  productRef: any;
  productId: number;
  productName: string;
  barcode?: string;
  batchNumber: string;
  totalInventory: number;
  totalUnits: number;
  expiryDate?: string;
  stockBarCode ?: string;
  place?: string;
  locations: { name: string; quantity: number }[];
  unitPrice: number;
  salePrice: number;
  wholeSalePrice: number;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryDbService {
  private dbPromise: Promise<IDBPDatabase<InventoryDB>>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private async initDB(): Promise<IDBPDatabase<InventoryDB>> {
    return openDB<InventoryDB>('inventory-db', 1, {
     upgrade(db, oldVersion, newVersion, transaction) {
        if (oldVersion < 1) {
          const store = db.createObjectStore('inventory', { keyPath: 'inventoryNo' });
          store.createIndex('by-productId', 'productId');
          store.createIndex('by-productName', 'productName');
          store.createIndex('by-batchNumber', 'batchNumber');
          store.createIndex('by-barcode', 'barcode');
          store.createIndex('by-expiryDate', 'expiryDate');
          store.createIndex('by-stockBarCode', 'stockBarCode');
          store.createIndex('by-place', 'place');
          store.createIndex('by-totalInventory', 'totalInventory');
          store.createIndex('by-description', 'description');
        }
        if (oldVersion < 2) {
          if (!db.objectStoreNames.contains('sales')) {
            const saleStore = db.createObjectStore('sales', { keyPath: 'orderNo' });
            saleStore.createIndex('by-orderNo', 'orderNo', { unique: true });
            saleStore.createIndex('by-saleDate', 'saleDate');
            saleStore.createIndex('by-customerRef', 'customerRef');
            saleStore.createIndex('by-paymentStatus', 'paymentStatus');
            saleStore.createIndex('by-syncStatus', 'syncStatus');
          }
        }
      }
    });
  }

  private async db() {
    return this.dbPromise;
  }

  // --- Inventory Methods ---
  async addOrUpdateStock(item: InventoryItem): Promise<number> {
    const db = await this.db();
    return db.put('inventory', item);
  }
  
  async getStockByBatchNumber(batchNumber: string): Promise<InventoryItem | null> {
    if (!batchNumber?.trim()) return null;
    const db = await this.db();
    const index = db.transaction('inventory').store.index('by-batchNumber');
    return await index.get(IDBKeyRange.only(batchNumber.trim())) || null;
  }

  // >>>>>> NEW METHOD ADDED FOR EDIT SCENARIO <<<<<<
  // Jab aap sale edit kar rahe hon, to is method ko call karen.
  // Ye DB ka stock (e.g. 1) aur current row ki quantity (e.g. 87) ko mila kar return karega (Total 88).
  async getAvailableStockForEdit(batchNumber: string, currentQtyInRow: number): Promise<number> {
    const item = await this.getStockByBatchNumber(batchNumber);
    const dbStock = item ? item.totalInventory : 0;
    
    // Logic: Agar DB main 1 hai aur row main 87 hai, to Asal limit 88 honi chahiye.
    // Ensure currentQtyInRow is a number
    const safeQty = Number(currentQtyInRow) || 0;
    
    return dbStock + safeQty;
  }
  // >>>>>> END NEW METHOD <<<<<<

  async getStocksByBatchNumbers(batchNumbers: string[]): Promise<InventoryItem[]> {
    const results: InventoryItem[] = [];
    for (const batch of batchNumbers) {
      const item = await this.getStockByBatchNumber(batch);
      if (item) results.push(item);
    }
    return results;
  }

  async addBulkStocks(items: InventoryItem[]): Promise<void> {
    const db = await this.db();
    const tx = db.transaction('inventory', 'readwrite');
    for (const item of items) {
      tx.store.put(item);
    }
    await tx.done;
  }

  async getStockById(inventoryNo: number): Promise<InventoryItem | undefined> {
    const db = await this.db();
    return db.get('inventory', inventoryNo);
  }

  async getAllStocks(): Promise<InventoryItem[]> {
    const db = await this.db();
    return db.getAll('inventory');
  }

  async deleteStock(inventoryNo: number): Promise<void> {
    const db = await this.db();
    await db.delete('inventory', inventoryNo);
  }

  async clearAllStocks(): Promise<void> {
    const db = await this.db();
    await db.clear('inventory');
  }

  async searchStocks(query: string): Promise<InventoryItem[]> {
    if (!query || query.trim() === '') return this.getAllStocks();

    const db = await this.db();
    const tx = db.transaction('inventory', 'readonly');
    const store = tx.store;
    const results: InventoryItem[] = [];
    const lowerQuery = query.toLowerCase().trim();

    const indexes = [
      store.index('by-productName'),
      store.index('by-batchNumber'),
      store.index('by-barcode'),
      store.index('by-place'),
    ];

    for (const index of indexes) {
      if (lowerQuery.length < 2) continue;
      try {
        const matches = await index.getAll(IDBKeyRange.bound(lowerQuery, lowerQuery + '\uffff'));
        for (const match of matches) {
          if (!results.find(r => r.inventoryNo === match.inventoryNo)) {
            results.push(match);
          }
        }
      } catch (err) {}
    }

    if (results.length === 0) {
      let all = await store.getAll();
      results.push(
        ...all.filter(item =>
          this.matchesQuery(item, lowerQuery)
        )
      );
    }
    return results;
  }

  private matchesQuery(item: InventoryItem, query: string): boolean {
    const q = query.toLowerCase();
    return (
      (item.productName?.toLowerCase().includes(q)) ||
      (item.batchNumber?.toLowerCase().includes(q)) ||
      (item.barcode?.toLowerCase().includes(q)) ||
      (item.place?.toLowerCase().includes(q)) ||
      (item.description?.toLowerCase().includes(q)) ||
      (item.productId?.toString().includes(query)) ||
      (item.inventoryNo?.toString().includes(query)) ||
      item.locations.some(loc => loc.name.toLowerCase().includes(q))
    );
  }

  async getStocksByProductId(productId: number): Promise<InventoryItem[]> {
    if (!productId) return [];
    const db = await this.db();
    const index = db.transaction('inventory').store.index('by-productId');
    return await index.getAll(IDBKeyRange.only(productId));
  }

  async searchByField(field: keyof InventoryItem | string, value: any): Promise<InventoryItem[]> {
    const db = await this.db();
    const indexedFields = ['productName', 'batchNumber', 'barcode', 'place', 'productId'];
    if (indexedFields.includes(field)) {
      const indexName = `by-${field}` as keyof InventoryDB['inventory']['indexes'];
      return db.getAllFromIndex('inventory', indexName, IDBKeyRange.bound(value, value + '\uffff'));
    }
    const all = await this.getAllStocks();
    return all.filter(item => {
      if (field.includes('.')) {
        const parts = field.split('.');
        let val: any = item;
        for (const part of parts) { val = val?.[part]; }
        return val != null && String(val).toLowerCase().includes(String(value).toLowerCase());
      }
      return String((item as any)[field] || '').toLowerCase().includes(String(value).toLowerCase());
    });
  }

  async searchByBarcode(scannedBarcode: string): Promise<InventoryItem[]> {
    if (!scannedBarcode) return [];
    const query = scannedBarcode.trim();
    if (query.length < 3) return []; 
    const db = await this.db();
    const tx = db.transaction('inventory', 'readonly');
    const index = tx.store.index('by-barcode');
    const results: InventoryItem[] = [];
    const exact = await index.getAll(query);
    if (exact.length > 0) {
      results.push(...exact);
    }
    if (results.length === 0) {
      const lowerQuery = query.toLowerCase();
      const allItems = await tx.store.getAll();
      for (const item of allItems) {
        const stored = (item?.productRef?.barcode || '').trim();
        if (stored && stored.toLowerCase().includes(lowerQuery)) {
          results.push(item);
        }
      }
    }
    await tx.done;
    return results;
  }

  // --- Sales Methods ---

  async saveSale(sale: SaleItem): Promise<void> {
    const db = await this.db();
    const normalizedSale = {
      ...sale,
      syncStatus: sale.syncStatus || 'pending',
      syncAttempts: sale.syncAttempts || 0,
      updatedAt: new Date().toISOString(),
      createdAt: sale.createdAt || new Date().toISOString(),
      localAction: sale.localAction || 'create',
    };

    try {
      await db.add('sales', normalizedSale);
      normalizedSale.localAction = 'create'; 
      console.log('New sale created locally:', normalizedSale.orderNo);
    } catch (error: any) {
      if (error.name === 'ConstraintError') {
        const existing = await db.get('sales', normalizedSale.orderNo);
        if (existing) {
          normalizedSale.localAction = existing.syncStatus === 'synced' ? 'update' : 'create';
          if (existing.syncStatus === 'synced') {
            normalizedSale.localAction = 'update';
          }
          await db.put('sales', normalizedSale);
          console.log('Sale edited locally → will UPDATE on sync:', normalizedSale.orderNo);
        }
      } else {
        throw error;
      }
    }
    await db.put('sales', normalizedSale);
  }

  // async getPendingSales(): Promise<SaleItem[]> {
  //   const db = await this.db();
  //   return db.getAllFromIndex('sales', 'by-syncStatus', 'pending');
  // }
  // InventoryDbService.ts

async getPendingSales(): Promise<SaleItem[]> {
  const db = await this.db();
  const pending = await db.getAllFromIndex('sales', 'by-syncStatus', 'pending');
  const failed = await db.getAllFromIndex('sales', 'by-syncStatus', 'failed');
  
  return [...pending, ...failed];
}

  async getFaildedSales(): Promise<SaleItem[]> {
    const db = await this.db();
    return db.getAllFromIndex('sales', 'by-syncStatus', 'failed');
  }

  async markSaleAsSynced(orderNo: string, fullServerResponse: any): Promise<void> {
    const db = await this.db();
    
    // Server ka response 'Source of Truth' hai
    const updatedSale = { ...fullServerResponse };

    // Ensure local DB flags are set correctly
    updatedSale.syncStatus = 'synced';
    updatedSale.syncAttempts = 0;
    updatedSale.errorMessage = undefined;

    // IMPORTANT: Local action ko 'update' kar do.
    updatedSale.localAction = 'update';

    // Data overwrite kar do
    await db.put('sales', updatedSale);
    console.log('Sale synced and updated from Server Response:', orderNo);
  }

  async markSaleAsFailed(orderNo: string, error: string): Promise<void> {
    const db = await this.db();
    const sale = await db.get('sales', orderNo);
    if (sale) {
      sale.syncStatus = 'failed';
      sale.errorMessage = error;
      sale.syncAttempts = (sale.syncAttempts || 0) + 1;
      sale.lastSyncAttempt = new Date().toISOString();
      await db.put('sales', sale);
    }
  }

  async getRecentSales(limit = 50): Promise<SaleItem[]> {
    const db = await this.db();
    const all = await db.getAllFromIndex('sales', 'by-saleDate');
    return all
      .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())
      .slice(0, limit);
  }

  async searchSales(query: string): Promise<SaleItem[]> {
    if (!query) return this.getRecentSales(100);
    const lower = query.toLowerCase();
    const all = await this.getRecentSales(200);
    return all.filter(sale =>
      sale.orderNo.toLowerCase().includes(lower) ||
      sale.customerName?.toLowerCase().includes(lower) ||
      sale.customerPhone?.includes(query) ||
      sale.saleDetail.some(item =>
        item.productName.toLowerCase().includes(lower) ||
        item.batchNumber.toLowerCase().includes(lower)
      )
    );
  }

  async getSaleByOrderNo(orderNo: string): Promise<SaleItem | null> {
    if (!orderNo) return null;
    const db = await this.db();
    const sale = await db.getFromIndex('sales', 'by-orderNo', orderNo);
    return sale || null;
  }

  // --- Reporting Helpers ---
  
  private getSalesStore(mode: 'readonly' | 'readwrite' = 'readonly') {
    return this.db().then(db => db.transaction('sales', mode).objectStore('sales'));
  }

  async getSalesCount(filters: any = {}): Promise<number> {
    const store = await this.getSalesStore();
    const all = await store.getAll();
    return this.filterSales(all, filters).length;
  }

  async getPaginatedSales(
    page: number,
    limit: number,
    filters: any = {},
    sortField = 'saleDate',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<{ data: SaleItem[]; totalItems: number; totalPages: number; page: number }> {
    const store = await this.getSalesStore();
    let sales: SaleItem[] = await store.getAll();
    sales = this.filterSales(sales, { ...filters });

    sales.sort((a, b) => {
      const aVal = this.getNestedValue(a, sortField) || '';
      const bVal = this.getNestedValue(b, sortField) || '';
      const result = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      return sortOrder === 'asc' ? result : -result;
    });

    const totalItems = sales.length;
    const totalPages = Math.ceil(totalItems / limit);
    const start = (page - 1) * limit;
    const data = sales.slice(start, start + limit);

    return { data, totalItems, totalPages, page };
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => (o ? o[p] : null), obj);
  }

  private filterSales(sales: SaleItem[], filters: SaleFilters): SaleItem[] {
    return sales.filter(sale => {
      for (const [key, value] of Object.entries(filters)) {
        if (value === null || value === undefined || value === '') continue;
        if (key === 'orderNo') {
          if (!sale.orderNo?.toLowerCase().includes(String(value).toLowerCase())) return false;
        }
        else if (key === 'customerRef') {
          if (sale.customerRef !== value && sale.walkingCustomer !== true) return false;
        }
        else if (key === 'paymentStatus') {
          if (sale.paymentStatus !== value) return false;
        }
        else if (key === 'saleDate') {
          const saleDate = new Date(sale.saleDate).getTime();
          const range: any = value;
          if (range && typeof range === 'object') {
            if (range.$gte && saleDate < new Date(range.$gte).getTime()) return false;
            if (range.$lte && saleDate > new Date(range.$lte).getTime()) return false;
          }
        }
        else {
          const saleValue = this.getNestedValue(sale, key);
          if (saleValue == null) return false;
          if (String(saleValue).toLowerCase() !== String(value).toLowerCase()) {
            if (!String(saleValue).toLowerCase().includes(String(value).toLowerCase())) {
              return false;
            }
          }
        }
      }
      return true;
    });
  }




  async deleteSale(orderNo: string): Promise<void> {
  const db = await this.db();
  await db.delete('sales', orderNo); 
}



// Sirf wo sales get karne ke liye jin ka originalOrderNo mojood hai
async getRegeneratedSales(): Promise<SaleItem[]> {
  const db = await this.db();
  const allSales = await db.getAll('sales'); // Saara data uthayega
  // Filter karega sirf unhe jin mein originalOrderNo ki field empty nahi hai
  return allSales.filter(sale => sale.originalOrderNo && sale.originalOrderNo !== '');
}



// --- Naya Method: Duplicate milne par Order Number update karne ke liye ---
  async updateOrderNumber(oldOrderNo: string, newOrderNo: string): Promise<void> {
    const db = await this.db();
    const tx = db.transaction('sales', 'readwrite');
    const store = tx.objectStore('sales');

    // 1. Purana record dhoondain
    const sale = await store.get(oldOrderNo);

    if (sale) {
      // 2. Purana record delete karein (kyunke primary key change ho rahi hai)
      await store.delete(oldOrderNo);

      // 3. Data update karein
      sale.orderNo = newOrderNo;
      sale.originalOrderNo = oldOrderNo; // Record ke liye purana number save kar letay hain
      sale.syncStatus = 'pending'; // Status dobara pending kar dein
      sale.errorMessage = ''; // Purana error saaf kar dein

      // 4. Naya record save karein
      await store.put(sale);
      console.log(`Order Number Updated: ${oldOrderNo} -> ${newOrderNo}`);
    }

    await tx.done;
  }

















async searchBystockBarCode(scannedValue: string): Promise<any[]> {
  if (!scannedValue) return [];
  const query = scannedValue.trim().toLowerCase();

  const db = await this.db();
  const tx = db.transaction('inventory', 'readonly');
  const allItems = await tx.store.getAll();
  const results: any[] = [];

  for (const item of allItems) {
    const rootDesc = (item.stockBarCode || '').toLowerCase().trim();
    const ref = Array.isArray(item.productRef) ? item.productRef[0] : item.productRef;
    const refDesc = (ref?.stockBarCode || '').toLowerCase().trim();

    // STRICT MATCH: Sirf description match ho rahi hai
    if (rootDesc === query || refDesc === query) {
      results.push(item);
    }
  }
  await tx.done;
  return results;
}
}