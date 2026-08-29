// import { Injectable } from '@angular/core';
// import { BehaviorSubject, Observable, from, of } from 'rxjs';
// import { catchError, map, switchMap, tap } from 'rxjs/operators';

// // Product interface
// export interface Product {
//   id: string | number;
//   name: string;
//   description?: string;
//   price: number;
//   stock: number;
//   category?: string;
//   productRef?: {
//     barcode?: string;
//     sku?: string;
//     manufacturerCode?: string;
//   };
//   images?: string[];
//   variants?: any[];
//   metadata?: any;
//   lastSynced?: Date;
//   isOffline?: boolean;
//   [key: string]: any; // Allow for dynamic properties
// }

// // IndexedDB configuration
// interface DBConfig {
//   dbName: string;
//   version: number;
//   stores: {
//     name: string;
//     keyPath: string;
//     indexes: Array<{
//       name: string;
//       keyPath: string;
//       unique: boolean;
//     }>;
//   }[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class IndexedDBService {
//   private db: IDBDatabase | null = null;
//   private dbInitialized: Promise<void>;
//   private dbConfig: DBConfig = {
//     dbName: 'POSDatabase',
//     version: 1,
//     stores: [
//       {
//         name: 'products',
//         keyPath: 'id',
//         indexes: [
//           { name: 'name', keyPath: 'name', unique: false },
//           { name: 'barcode', keyPath: 'productRef.barcode', unique: true },
//           { name: 'sku', keyPath: 'productRef.sku', unique: true },
//           { name: 'category', keyPath: 'category', unique: false },
//           { name: 'lastSynced', keyPath: 'lastSynced', unique: false }
//         ]
//       }
//     ]
//   };

//   // BehaviorSubject to emit products
//   private productsSubject = new BehaviorSubject<Product[]>([]);
//   public products$: Observable<Product[]> = this.productsSubject.asObservable();

//   // Loading and error states
//   private loadingSubject = new BehaviorSubject<boolean>(false);
//   public loading$: Observable<boolean> = this.loadingSubject.asObservable();

//   private errorSubject = new BehaviorSubject<string | null>(null);
//   public error$: Observable<string | null> = this.errorSubject.asObservable();

//   // Database ready state
//   private dbReadySubject = new BehaviorSubject<boolean>(false);
//   public dbReady$: Observable<boolean> = this.dbReadySubject.asObservable();

//   constructor() {
//     console.log('IndexedDBService: Starting initialization...');
//     this.dbInitialized = this.initializeDB().catch(error => {
//       console.error('IndexedDBService: Fatal initialization error:', error);
//       this.errorSubject.next('Failed to initialize database: ' + error.message);
//       // Don't re-throw here to prevent unhandled promise rejection
//       // The error will be thrown when ensureDbInitialized is called
//     });
//   }

//   /**
//    * Initialize IndexedDB
//    */
//   private async initializeDB(): Promise<void> {
//     try {
//       console.log('IndexedDBService: Opening database...');
//       this.db = await this.openDB();
      
//       if (!this.db) {
//         throw new Error('Database object is null after opening');
//       }
      
//       console.log('IndexedDBService: Database opened successfully');
//       this.dbReadySubject.next(true);
      
//       // Load initial products WITHOUT going through ensureDbInitialized
//       console.log('IndexedDBService: Loading initial products...');
//       await this.loadInitialProducts();
//       console.log('IndexedDBService: Initialization complete');
      
//     } catch (error) {
//       console.error('IndexedDBService: Initialization failed:', error);
//       this.errorSubject.next('Failed to initialize database: ' + (error as Error).message);
//       this.dbReadySubject.next(false);
//       throw error;
//     }
//   }

//   /**
//    * Load initial products during initialization (without ensureDbInitialized check)
//    */
//   private async loadInitialProducts(): Promise<void> {
//     if (!this.db) {
//       console.warn('IndexedDBService: Cannot load products - database not ready');
//       return;
//     }

//     try {
//       this.loadingSubject.next(true);
      
//       // Direct database access without ensureDbInitialized
//       const products = await new Promise<Product[]>((resolve, reject) => {
//         const transaction = this.db!.transaction(['products'], 'readonly');
//         const store = transaction.objectStore('products');
//         const request = store.getAll();

//         request.onsuccess = () => {
//           resolve(request.result || []);
//         };

//         request.onerror = () => {
//           reject(new Error('Failed to get products'));
//         };
//       });
      
//       console.log(`IndexedDBService: Loaded ${products.length} products`);
//       this.productsSubject.next(products);
//       this.errorSubject.next(null);
//     } catch (error) {
//       console.error('IndexedDBService: Failed to load initial products:', error);
//       this.productsSubject.next([]);
//     } finally {
//       this.loadingSubject.next(false);
//     }
//   }

//   /**
//    * Ensure database is initialized before operations
//    */
//   private async ensureDbInitialized(): Promise<void> {
//     try {
//       await this.dbInitialized;
      
//       if (!this.db) {
//         throw new Error('Database not initialized after waiting');
//       }
//     } catch (error) {
//       console.error('IndexedDBService: ensureDbInitialized failed:', error);
//       throw new Error('Database initialization failed. Please refresh the page.');
//     }
//   }

//   /**
//    * Open IndexedDB connection
//    */
//   private openDB(): Promise<IDBDatabase> {
//     return new Promise((resolve, reject) => {
//       console.log('IndexedDBService: Checking IndexedDB availability...');
      
//       // Check if IndexedDB is available
//       if (!window.indexedDB) {
//         const error = new Error('IndexedDB is not supported in this browser');
//         console.error('IndexedDBService:', error);
//         reject(error);
//         return;
//       }

//       console.log(`IndexedDBService: Opening database "${this.dbConfig.dbName}" version ${this.dbConfig.version}...`);
      
//       let request: IDBOpenDBRequest;
//       try {
//         request = indexedDB.open(this.dbConfig.dbName, this.dbConfig.version);
//       } catch (error) {
//         console.error('IndexedDBService: Failed to call indexedDB.open():', error);
//         reject(error);
//         return;
//       }

//       // Add a timeout to prevent infinite waiting
//       const timeout = setTimeout(() => {
//         console.error('IndexedDBService: Database opening timeout after 10 seconds');
//         reject(new Error('Database opening timeout'));
//       }, 10000);

//       request.onerror = (event) => {
//         clearTimeout(timeout);
//         console.error('IndexedDBService: Database opening error:', request.error, event);
//         reject(new Error(`Failed to open IndexedDB: ${request.error?.message || 'Unknown error'}`));
//       };

//       request.onsuccess = (event) => {
//         clearTimeout(timeout);
//         const db = request.result;
        
//         if (!db) {
//           console.error('IndexedDBService: Database is null after opening');
//           reject(new Error('Database is null after opening'));
//           return;
//         }
        
//         console.log('IndexedDBService: Database opened successfully, version:', db.version);
        
//         // Add error handler for the database
//         db.onerror = (dbEvent) => {
//           console.error('IndexedDBService: Database runtime error:', dbEvent);
//         };
        
//         resolve(db);
//       };

//       request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
//         console.log(`IndexedDBService: Upgrade needed from version ${event.oldVersion} to ${event.newVersion}`);
//         const db = (event.target as IDBOpenDBRequest).result;

//         this.dbConfig.stores.forEach(storeConfig => {
//           // Create object store if it doesn't exist
//           if (!db.objectStoreNames.contains(storeConfig.name)) {
//             console.log(`IndexedDBService: Creating object store "${storeConfig.name}"`);
            
//             try {
//               const objectStore = db.createObjectStore(storeConfig.name, {
//                 keyPath: storeConfig.keyPath,
//                 autoIncrement: false
//               });

//               // Create indexes
//               storeConfig.indexes.forEach(index => {
//                 try {
//                   console.log(`IndexedDBService: Creating index "${index.name}" on "${index.keyPath}"`);
//                   objectStore.createIndex(index.name, index.keyPath, { unique: index.unique });
//                 } catch (error) {
//                   console.warn(`IndexedDBService: Failed to create index ${index.name}:`, error);
//                   // Continue with other indexes even if one fails
//                 }
//               });
//             } catch (error) {
//               console.error(`IndexedDBService: Failed to create object store ${storeConfig.name}:`, error);
//               throw error; // This will reject the promise
//             }
//           } else {
//             console.log(`IndexedDBService: Object store "${storeConfig.name}" already exists`);
//           }
//         });
//       };

//       request.onblocked = () => {
//         clearTimeout(timeout);
//         console.warn('IndexedDBService: Database opening blocked. Please close all other tabs with this site open.');
//         reject(new Error('Database opening blocked. Please close all other tabs and refresh.'));
//       };
//     });
//   }

//   /**
//    * Add or update a single product
//    */
//   public async addProduct(product: Product): Promise<Product> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readwrite');
//       const store = transaction.objectStore('products');
      
//       // Add timestamp for offline tracking
//       const productWithMeta = {
//         ...product,
//         lastSynced: new Date(),
//         isOffline: false
//       };

//       const request = store.put(productWithMeta);

//       request.onsuccess = async () => {
//         await this.loadAllProducts();
//         resolve(productWithMeta);
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to add product'));
//       };
//     });
//   }

//   /**
//    * Add multiple products (bulk insert)
//    */
//   public async addProducts(products: Product[]): Promise<void> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readwrite');
//       const store = transaction.objectStore('products');

//       products.forEach(product => {
//         const productWithMeta = {
//           ...product,
//           lastSynced: new Date(),
//           isOffline: false
//         };
//         store.put(productWithMeta);
//       });

//       transaction.oncomplete = async () => {
//         await this.loadAllProducts();
//         resolve();
//       };

//       transaction.onerror = () => {
//         reject(new Error('Failed to add products'));
//       };
//     });
//   }

//   /**
//    * Get a single product by ID
//    */
//   public async getProduct(id: string | number): Promise<Product | null> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readonly');
//       const store = transaction.objectStore('products');
//       const request = store.get(id);

//       request.onsuccess = () => {
//         resolve(request.result || null);
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to get product'));
//       };
//     });
//   }

//   /**
//    * Get all products
//    */
//   public async getAllProducts(): Promise<Product[]> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readonly');
//       const store = transaction.objectStore('products');
//       const request = store.getAll();

//       request.onsuccess = () => {
//         resolve(request.result || []);
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to get products'));
//       };
//     });
//   }

//   /**
//    * Load all products and emit through BehaviorSubject
//    * This method is for use AFTER initialization is complete
//    */
//   private async loadAllProducts(): Promise<void> {
//     try {
//       this.loadingSubject.next(true);
//       const products = await this.getAllProducts();
//       this.productsSubject.next(products);
//       this.errorSubject.next(null);
//     } catch (error) {
//       console.error('Failed to load products:', error);
//       this.errorSubject.next('Failed to load products');
//     } finally {
//       this.loadingSubject.next(false);
//     }
//   }

//   /**
//    * Delete a product by ID
//    */
//   public async deleteProduct(id: string | number): Promise<void> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readwrite');
//       const store = transaction.objectStore('products');
//       const request = store.delete(id);

//       request.onsuccess = async () => {
//         await this.loadAllProducts();
//         resolve();
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to delete product'));
//       };
//     });
//   }

//   /**
//    * Update a product
//    */
//   public async updateProduct(product: Product): Promise<Product> {
//     return this.addProduct(product); // put method handles both add and update
//   }

//   /**
//    * Clear all products
//    */
//   public async clearProducts(): Promise<void> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readwrite');
//       const store = transaction.objectStore('products');
//       const request = store.clear();

//       request.onsuccess = async () => {
//         await this.loadAllProducts();
//         resolve();
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to clear products'));
//       };
//     });
//   }

//   /**
//    * Search products by any key or nested key
//    * Supports deep property search like 'productRef.barcode'
//    */
//   public async searchProducts(searchTerm: string, searchFields?: string[]): Promise<Product[]> {
//     const products = await this.getAllProducts();
    
//     if (!searchTerm || searchTerm.trim() === '') {
//       return products;
//     }

//     const term = searchTerm.toLowerCase();
    
//     return products.filter(product => {
//       // If specific fields are provided, search only in those
//       if (searchFields && searchFields.length > 0) {
//         return searchFields.some(field => {
//           const value = this.getNestedProperty(product, field);
//           return this.matchesSearchTerm(value, term);
//         });
//       }
      
//       // Otherwise, search in all properties recursively
//       return this.searchInObject(product, term);
//     });
//   }

//   /**
//    * Advanced search with multiple criteria
//    */
//   public async searchProductsAdvanced(criteria: {
//     searchTerm?: string;
//     category?: string;
//     minPrice?: number;
//     maxPrice?: number;
//     inStock?: boolean;
//     barcode?: string;
//     sku?: string;
//   }): Promise<Product[]> {
//     let products = await this.getAllProducts();

//     // Apply filters
//     if (criteria.searchTerm) {
//       const term = criteria.searchTerm.toLowerCase();
//       products = products.filter(p => 
//         this.searchInObject(p, term)
//       );
//     }

//     if (criteria.category) {
//       products = products.filter(p => p.category === criteria.category);
//     }

//     if (criteria.minPrice !== undefined) {
//       products = products.filter(p => p.price >= criteria.minPrice!);
//     }

//     if (criteria.maxPrice !== undefined) {
//       products = products.filter(p => p.price <= criteria.maxPrice!);
//     }

//     if (criteria.inStock !== undefined) {
//       products = products.filter(p => criteria.inStock ? p.stock > 0 : p.stock === 0);
//     }

//     if (criteria.barcode) {
//       products = products.filter(p => 
//         p.productRef?.barcode === criteria.barcode
//       );
//     }

//     if (criteria.sku) {
//       products = products.filter(p => 
//         p.productRef?.sku === criteria.sku
//       );
//     }

//     return products;
//   }

//   /**
//    * Get product by barcode using index
//    */
//   public async getProductByBarcode(barcode: string): Promise<Product | null> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readonly');
//       const store = transaction.objectStore('products');
//       const index = store.index('barcode');
//       const request = index.get(barcode);

//       request.onsuccess = () => {
//         resolve(request.result || null);
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to get product by barcode'));
//       };
//     });
//   }

//   /**
//    * Get products by category using index
//    */
//   public async getProductsByCategory(category: string): Promise<Product[]> {
//     await this.ensureDbInitialized();
    
//     return new Promise((resolve, reject) => {
//       const transaction = this.db!.transaction(['products'], 'readonly');
//       const store = transaction.objectStore('products');
//       const index = store.index('category');
//       const request = index.getAll(category);

//       request.onsuccess = () => {
//         resolve(request.result || []);
//       };

//       request.onerror = () => {
//         reject(new Error('Failed to get products by category'));
//       };
//     });
//   }

//   /**
//    * Sync products with API
//    * This method should be called by your existing API service
//    */
//   public async syncWithAPI(apiProducts: Product[]): Promise<void> {
//     try {
//       this.loadingSubject.next(true);
      
//       // Clear existing products and add new ones
//       await this.clearProducts();
//       await this.addProducts(apiProducts);
      
//       console.log(`Synced ${apiProducts.length} products from API`);
//     } catch (error) {
//       console.error('Sync failed:', error);
//       this.errorSubject.next('Failed to sync with API');
//       throw error;
//     } finally {
//       this.loadingSubject.next(false);
//     }
//   }

//   /**
//    * Get products that need syncing (offline products)
//    */
//   public async getOfflineProducts(): Promise<Product[]> {
//     const products = await this.getAllProducts();
//     return products.filter(p => p.isOffline === true);
//   }

//   /**
//    * Mark product as synced
//    */
//   public async markProductAsSynced(productId: string | number): Promise<void> {
//     const product = await this.getProduct(productId);
//     if (product) {
//       product.isOffline = false;
//       product.lastSynced = new Date();
//       await this.updateProduct(product);
//     }
//   }

//   // Helper methods for deep property access and searching

//   /**
//    * Get nested property value from object
//    */
//   private getNestedProperty(obj: any, path: string): any {
//     const keys = path.split('.');
//     let value = obj;

//     for (const key of keys) {
//       if (value && typeof value === 'object' && key in value) {
//         value = value[key];
//       } else {
//         return undefined;
//       }
//     }

//     return value;
//   }

//   /**
//    * Check if a value matches the search term
//    */
//   private matchesSearchTerm(value: any, term: string): boolean {
//     if (value === null || value === undefined) {
//       return false;
//     }

//     if (typeof value === 'string') {
//       return value.toLowerCase().includes(term);
//     }

//     if (typeof value === 'number') {
//       return value.toString().includes(term);
//     }

//     if (Array.isArray(value)) {
//       return value.some(item => this.matchesSearchTerm(item, term));
//     }

//     if (typeof value === 'object') {
//       return this.searchInObject(value, term);
//     }

//     return false;
//   }

//   /**
//    * Recursively search in object properties
//    */
//   private searchInObject(obj: any, term: string): boolean {
//     for (const key in obj) {
//       if (obj.hasOwnProperty(key)) {
//         const value = obj[key];
        
//         if (this.matchesSearchTerm(value, term)) {
//           return true;
//         }
//       }
//     }
//     return false;
//   }

//   /**
//    * Get database statistics
//    */
//   public async getDatabaseStats(): Promise<{
//     totalProducts: number;
//     offlineProducts: number;
//     lastSync: Date | null;
//   }> {
//     const products = await this.getAllProducts();
//     const offlineProducts = products.filter(p => p.isOffline === true);
//     const lastSyncedProduct = products
//       .filter(p => p.lastSynced)
//       .sort((a, b) => new Date(b.lastSynced!).getTime() - new Date(a.lastSynced!).getTime())[0];

//     return {
//       totalProducts: products.length,
//       offlineProducts: offlineProducts.length,
//       lastSync: lastSyncedProduct?.lastSynced || null
//     };
//   }

//   /**
//    * Export products to JSON
//    */
//   public async exportProducts(): Promise<string> {
//     const products = await this.getAllProducts();
//     return JSON.stringify(products, null, 2);
//   }

//   /**
//    * Import products from JSON
//    */
//   public async importProducts(jsonString: string): Promise<void> {
//     try {
//       const products = JSON.parse(jsonString) as Product[];
//       await this.addProducts(products);
//     } catch (error) {
//       throw new Error('Invalid JSON format');
//     }
//   }

//   /**
//    * Check if database is ready
//    */
//   public async isReady(): Promise<boolean> {
//     try {
//       await this.ensureDbInitialized();
//       return true;
//     } catch {
//       return false;
//     }
//   }

//   /**
//    * Wait for database to be ready
//    */
//   public async waitForReady(): Promise<void> {
//     console.log('IndexedDBService.waitForReady(): Starting...');
    
//     try {
//       await this.ensureDbInitialized();
//       console.log('IndexedDBService.waitForReady(): Database ready!');
//     } catch (error) {
//       console.error('IndexedDBService.waitForReady(): Failed:', error);
//       throw error;
//     }
//   }
  
//   /**
//    * Get initialization status for debugging
//    */
//   public getStatus(): { ready: boolean; error: string | null; db: boolean } {
//     return {
//       ready: this.dbReadySubject.value,
//       error: this.errorSubject.value,
//       db: !!this.db
//     };
//   }
// }