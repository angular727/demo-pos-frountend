import { Injectable } from '@angular/core';
import { openDB, IDBPDatabase, DBSchema } from 'idb';

// Database Schema Definition
interface ProductMasterDB extends DBSchema {
  products: {
    key: number; // Ab productId hamari primary key hai
    value: ProductItem;
    indexes: {
      'by-barcode': string;
      'by-name': string;
      'by-category': string;
    };
  };
}

export interface ProductItem {
  _id?: string; // Optional rakha hai kyunke ab focus productId par hai
  productId: number;
  barcode: string;
  name: string;
  ProductsNameurdu?: string;
  categoryName?: string;
  brand?: string;
  unit?: string;
  packType?: string;
  unitPerpack?: number;
  limit?: string | number;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductDbService {
  private dbPromise: Promise<IDBPDatabase<ProductMasterDB>>;

  constructor() {
    // Version 1 se 2 kar diya hai taake keyPath update ho sake
    this.dbPromise = openDB<ProductMasterDB>('product-master-db', 2, {
      upgrade(db, oldVersion, newVersion, transaction) {
        // Agar purana store 'products' exist karta hai to use delete karein
        if (db.objectStoreNames.contains('products')) {
          db.deleteObjectStore('products');
        }

        // Naya store banayein jisme 'productId' unique key hogi
        const store = db.createObjectStore('products', { keyPath: 'productId' });
        
        // Indexes create karein
        store.createIndex('by-barcode', 'barcode');
        store.createIndex('by-name', 'name');
        store.createIndex('by-category', 'categoryName');
      },
    });
  }

  /**
   * Master Products ko bulk mein add ya update karne ke liye.
   * .put() use karne se agar same productId ka product pehle se hoga to wo update ho jayega, 
   * naya duplicate create nahi hoga.
   */
  async addBulkProducts(items: ProductItem[]): Promise<void> {
    const db = await this.dbPromise;
    const tx = db.transaction('products', 'readwrite');
    const store = tx.objectStore('products');

    for (const item of items) {
      // Data type safety: productId ko number mein convert karna zaroori hai
      const formattedItem = {
        ...item,
        productId: Number(item.productId)
      };
      await store.put(formattedItem); 
    }
    await tx.done;
  }

  // Barcode se product dhoondne ke liye
  async getProductByBarcode(barcode: string): Promise<ProductItem | undefined> {
    const db = await this.dbPromise;
    return db.getFromIndex('products', 'by-barcode', barcode);
  }

  // ProductId (Number) se product lene ke liye
  async getProductById(productId: number): Promise<ProductItem | undefined> {
    const db = await this.dbPromise;
    return db.get('products', Number(productId));
  }

  // Tamam products ki list lene ke liye
  async getAllProducts(): Promise<ProductItem[]> {
    const db = await this.dbPromise;
    return db.getAll('products');
  }

  // Search logic (Name, Barcode ya ID ke zariye)
  async searchProducts(query: string): Promise<ProductItem[]> {
    const all = await this.getAllProducts();
    const q = query.toLowerCase().trim();
    if (!q) return all;

    return all.filter(p => 
      p.name?.toLowerCase().includes(q) || 
      p.barcode?.includes(q) || 
      p.productId?.toString().includes(q)
    );
  }

  // Database khali karne ke liye (Reset sync ke waqt kaam aata hai)
  async clearAllProducts(): Promise<void> {
    const db = await this.dbPromise;
    await db.clear('products');
  }
}