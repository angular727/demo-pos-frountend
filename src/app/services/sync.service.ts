// import { Injectable } from '@angular/core';
// import { BehaviorSubject, Observable, from, timer, of, combineLatest } from 'rxjs';
// import { switchMap, map, catchError, tap, filter, retry } from 'rxjs/operators';
// import { IndexDBService, Product, Sale } from './indexDB.service';
// import { GenericService } from './utilities/generic.service';
// import { apiType } from '../shared/constant/APIEndpoints';


// export interface SyncStatus {
//   isOnline: boolean;
//   isSyncing: boolean;
//   lastSyncTime: Date | null;
//   pendingCount: number;
//   syncErrors: string[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class SyncService {
//   private syncStatus$ = new BehaviorSubject<SyncStatus>({
//     isOnline: navigator.onLine,
//     isSyncing: false,
//     lastSyncTime: null,
//     pendingCount: 0,
//     syncErrors: []
//   });

//   private syncInterval = 30000; // 30 seconds
//   private lastProductSync: Date | null = null;

//   constructor(
//     private indexDB: IndexDBService,
//     private genericService: GenericService
//   ) {
//     this.initializeSync();
//   }

//   private initializeSync(): void {
//     // Monitor online status
//     this.indexDB.isOnline().subscribe(isOnline => {
//       this.updateSyncStatus({ isOnline });
//       if (isOnline) {
//         this.performSync();
//       }
//     });

//     // Monitor pending sync count
//     this.indexDB.getPendingSyncCount().subscribe(count => {
//       this.updateSyncStatus({ pendingCount: count });
//     });

//     // Start periodic sync
//     timer(0, this.syncInterval)
//       .pipe(
//         filter(() => this.syncStatus$.value.isOnline && !this.syncStatus$.value.isSyncing)
//       )
//       .subscribe(() => this.performSync());
//   }

//   // Get sync status
//   getSyncStatus(): Observable<SyncStatus> {
//     return this.syncStatus$.asObservable();
//   }

//   // Update sync status
//   private updateSyncStatus(partial: Partial<SyncStatus>): void {
//     this.syncStatus$.next({
//       ...this.syncStatus$.value,
//       ...partial
//     });
//   }

//   // Main sync orchestrator
//   async performSync(): Promise<void> {
//     if (!navigator.onLine || this.syncStatus$.value.isSyncing) {
//       return;
//     }

//     console.log('Starting sync process...');
//     this.updateSyncStatus({ isSyncing: true, syncErrors: [] });

//     try {
//       // Check server connection first
//       const isConnected = await this.genericService.checkServerConnection().toPromise();
//       if (!isConnected) {
//         throw new Error('Cannot connect to server');
//       }

//       // Sync products from server
//       await this.syncProductsFromServer();

//       // Sync pending sales to server
//       await this.syncSalesToServer();

//       // Update last sync time
//       this.updateSyncStatus({
//         lastSyncTime: new Date(),
//         isSyncing: false
//       });

//       console.log('Sync completed successfully');
//     } catch (error: any) {
//       console.error('Sync failed:', error);
//       this.updateSyncStatus({
//         isSyncing: false,
//         syncErrors: [...this.syncStatus$.value.syncErrors, error.message]
//       });
//     }
//   }

//   // Sync products from server to local
//   private async syncProductsFromServer(): Promise<void> {
//     try {
//       let products: Product[];

//       // If we have a last sync time, only get updated products
//       if (this.lastProductSync) {
//         products = await this.genericService.getAllWithQuery(apiType.product, { updatedAt: this.lastProductSync })
//           .toPromise() || [];
//         console.log(`Fetched ${products.length} updated products`);
//       } else {
//         // Full sync
//         products = await this.genericService.getAll(apiType.product).toPromise() || [];
//         console.log(`Fetched ${products.length} products (full sync)`);
//       }

//       if (products.length > 0) {
//         await this.indexDB.saveProducts(products);
//         this.lastProductSync = new Date();
//       }
//     } catch (error) {
//       console.error('Failed to sync products:', error);
//       throw new Error('Product sync failed');
//     }
//   }

//   // Sync sales from local to server
//   private async syncSalesToServer(): Promise<void> {
//     try {
//       const unsyncedSales = await this.indexDB.getUnsyncedSales();
      
//       if (unsyncedSales.length === 0) {
//         console.log('No unsynced sales');
//         return;
//       }

//       console.log(`Syncing ${unsyncedSales.length} sales...`);

//       // Try batch sync first
//       try {
//         const result = await this.genericService.batchSyncSales(apiType.sale, unsyncedSales)
//           .toPromise();
        
//         if (result && result.syncedIds) {
//           // Mark all successfully synced sales
//           for (const saleId of result.syncedIds) {
//             await this.indexDB.markSaleAsSynced(saleId);
//           }
//           console.log(`Successfully synced ${result.syncedIds.length} sales`);
//         }
//       } catch (batchError) {
//         // If batch fails, try individual sync
//         console.warn('Batch sync failed, trying individual sync...', batchError);
//         await this.syncSalesIndividually(unsyncedSales);
//       }
//     } catch (error) {
//       console.error('Failed to sync sales:', error);
//       throw new Error('Sales sync failed');
//     }
//   }

//   // Sync sales one by one (fallback)
//   private async syncSalesIndividually(sales: Sale[]): Promise<void> {
//     let syncedCount = 0;
//     const failedSales: string[] = [];

//     for (const sale of sales) {
//       try {
//         await this.genericService.create(apiType.sale, sale).toPromise();
//         await this.indexDB.markSaleAsSynced(sale.id);
//         syncedCount++;
//       } catch (error) {
//         console.error(`Failed to sync sale ${sale.id}:`, error);
//         failedSales.push(sale.id);
//       }
//     }

//     console.log(`Synced ${syncedCount}/${sales.length} sales individually`);
//     if (failedSales.length > 0) {
//       throw new Error(`Failed to sync ${failedSales.length} sales`);
//     }
//   }

//   // Force sync (manual trigger)
//   forceSync(): Observable<boolean> {
//     return from(this.performSync()).pipe(
//       map(() => true),
//       catchError(error => {
//         console.error('Force sync failed:', error);
//         return of(false);
//       })
//     );
//   }

//   // Load initial products if empty
//   async loadInitialProducts(): Promise<void> {
//     const localProducts = await this.indexDB.getAllProducts().toPromise();
    
//     if (!localProducts || localProducts.length === 0) {
//       console.log('No local products, fetching from server...');
//       await this.syncProductsFromServer();
//     }
//   }

//   // Get products (prefer local, fallback to API)
//   getProducts(): Observable<Product[]> {
//     return this.indexDB.getAllProducts().pipe(
//       switchMap(products => {
//         if (products && products.length > 0) {
//           return of(products);
//         }
//         // If no local products, try to fetch from server
//         return this.genericService.getAll(apiType.product).pipe(
//           tap(serverProducts => {
//             // Save to local for future use
//             this.indexDB.saveProducts(serverProducts);
//           }),
//           catchError(() => of([])) // Return empty array if both fail
//         );
//       })
//     );
//   }

//   // Create sale with offline support
//   createSale(sale: Sale): Observable<boolean> {
//     return from(this.indexDB.createSale(sale)).pipe(
//       switchMap(() => {
//         // If online, try to sync immediately
//         if (navigator.onLine) {
//           return this.genericService.create(apiType.sale, sale).pipe(
//             tap(() => this.indexDB.markSaleAsSynced(sale.id)),
//             map(() => true),
//             catchError(() => of(true)) // Sale saved locally, will sync later
//           );
//         }
//         return of(true); // Saved locally for later sync
//       })
//     );
//   }

//   // Get sales history
//   getSalesHistory(page: number = 1, pageSize: number = 20): Observable<{ sales: Sale[], total: number }> {
//     // Always get from local first for immediate response
//     return from(this.indexDB.getSales(page, pageSize)).pipe(
//       tap(() => {
//         // Trigger background sync if online
//         if (navigator.onLine && !this.syncStatus$.value.isSyncing) {
//           this.performSync(); // Don't wait for this
//         }
//       })
//     );
//   }

//   // Clear all local data
//   clearLocalData(): Observable<boolean> {
//     return from(this.indexDB.clearAllData()).pipe(
//       map(() => {
//         this.lastProductSync = null;
//         this.updateSyncStatus({
//           lastSyncTime: null,
//           pendingCount: 0,
//           syncErrors: []
//         });
//         return true;
//       }),
//       catchError(error => {
//         console.error('Failed to clear local data:', error);
//         return of(false);
//       })
//     );
//   }

//   // Get sync statistics
//   getSyncStatistics(): Observable<{
//     totalProducts: number;
//     totalSales: number;
//     unsyncedSales: number;
//     lastSync: Date | null;
//   }> {
//     return combineLatest([
//       this.indexDB.getAllProducts(),
//       from(this.indexDB.getSales(1, 1000)), // Get up to 1000 sales for counting
//       from(this.indexDB.getUnsyncedSales())
//     ]).pipe(
//       map(([products, salesData, unsyncedSales]) => ({
//         totalProducts: products.length,
//         totalSales: salesData.total,
//         unsyncedSales: unsyncedSales.length,
//         lastSync: this.syncStatus$.value.lastSyncTime
//       }))
//     );
//   }


// }