import { Component, OnInit, OnDestroy, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Services
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { SettingsService } from 'src/app/services/settings.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ExcelDownloadService } from 'src/app/services/utilities/excel.service';
import { InventoryDbService } from 'src/app/services/simple-indexDB.service';

// Constants
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, SaleList } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { MenuIdsResolved } from 'src/app/services/utilities/utility.service';

@Component({
  selector: 'app-export',
  templateUrl: './export.component.html',
  styleUrls: ['./export.component.scss']
})
export class ExportComponent implements OnInit, OnDestroy {
  // Inputs/Configs
  apiEndpoint = apiType.sale;
  columns: any = SaleList;
  tableId = MenuIds.saleList;
  extraParams: any = {};
  options: any = { getLocalData: false };

  // Data
  data: any[] = [];
  visibleColumns: any[] = [];
  showTableLoader = false;
  isExporting = false;
  forceLocalMode = false;
  menuName: string = '';
  currentUser: any;
  getUserRole: any;

  // Pagination
  dataPagination: any = {
    totalItems: 0,
    currentPage: 1,
    totalPages: 0,
  };
  perpageData = 30;

  // Filters
  filterValues: any = {};
  topFilterObject: any = {};
  dateFilter: any = { startDate: '', endDate: '' };
  tableSettings: any = { buttonColor: '#4f46e5' };

  private destroy$ = new Subject<void>();

  constructor(
    private genericService: GenericService,
    private popupService: PopupService,
    private settingsService: SettingsService,
    private authService: AuthService,
    private excelService: ExcelDownloadService,
    private indexedDBService: InventoryDbService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.menuName = MenuIdsResolved[this.tableId]?.text || 'Sale Export';
    this.getUserRole = this.authService.getUserRole();
    this.visibleColumns = this.columns;
    this.loadSettings();
    this.getAlldata();
  }

  private loadSettings(): void {
    this.settingsService.getGlobalSettings()
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        if (settings?.styling) {
          this.tableSettings = settings.styling;
          this.perpageData = parseInt(settings?.styling.perPage) || 30;
          this.cdr.detectChanges();
        }
      });
  }

  // ==================== DATA LOADING ====================

  async getAlldata(): Promise<void> {
    this.showTableLoader = true;
    const searchQuery = {
      ...this.extraParams,
      ...this.filterValues,
      ...this.topFilterObject,
    };

    if (!navigator.onLine || this.forceLocalMode) {
      await this.loadOfflineData(searchQuery);
    } else {
      this.loadOnlineData(searchQuery);
    }
  }

  private async loadOfflineData(searchQuery: any): Promise<void> {
    try {
      const result = await this.indexedDBService.getPaginatedSales(
        this.dataPagination.currentPage || 1,
        this.perpageData,
        searchQuery,
        'saleDate',
        'desc'
      );
      this.updatePaginationData(result);
    } catch (err) {
      console.error('Offline load failed', err);
    } finally {
      this.showTableLoader = false;
      this.cdr.detectChanges();
    }
  }

  private loadOnlineData(searchQuery: any): void {
    this.genericService
      .getPaginatedWithQuery(
        this.apiEndpoint,
        this.perpageData,
        this.dataPagination.currentPage,
        searchQuery,
        this.tableSettings.sortOrder
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => this.updatePaginationData(res),
        error: (err) => {
          this.showTableLoader = false;
          this.popupService.openModal(TriggerNames.error, err);
          this.cdr.detectChanges();
        }
      });
  }

  private updatePaginationData(response: any): void {
    this.showTableLoader = false;
    if (!response || !response.data) {
      this.data = [];
      this.dataPagination.totalItems = 0;
    } else {
      this.data = response.data;
      this.dataPagination.currentPage = parseInt(response.page) || 1;
      this.dataPagination.totalItems = parseInt(response.totalItems) || 0;
      this.dataPagination.totalPages = parseInt(response.totalPages) || 0;
    }
    this.cdr.detectChanges();
  }

  // ==================== EXPORT ALL FILTERED DATA ====================

  private buildSearchQuery(): any {
    return {
      ...this.extraParams,
      ...this.filterValues,
      ...this.topFilterObject,
    };
  }

  private async fetchAllPagesOnline(searchQuery: any): Promise<any[]> {
    // First get total pages from current pagination state
    const totalPages = this.dataPagination.totalPages || 1;
    const requests: Promise<any>[] = [];

    for (let page = 1; page <= totalPages; page++) {
      requests.push(
        this.genericService
          .getPaginatedWithQuery(
            this.apiEndpoint,
            this.perpageData,
            page,
            searchQuery,
            this.tableSettings.sortOrder
          )
          .toPromise()
      );
    }

    const results = await Promise.all(requests);
    const allData: any[] = [];
    results.forEach(res => {
      if (res?.data) allData.push(...res.data);
    });
    return allData;
  }

  private async fetchAllOffline(searchQuery: any): Promise<any[]> {
    try {
      const result = await this.indexedDBService.getPaginatedSales(
        1,
        99999,
        searchQuery,
        'saleDate',
        'desc'
      );
      return result?.data || [];
    } catch (err) {
      console.error('Offline export failed', err);
      return [];
    }
  }

  async getAllDataForExport(): Promise<any[]> {
    const searchQuery = this.buildSearchQuery();

    if (!navigator.onLine || this.forceLocalMode) {
      return await this.fetchAllOffline(searchQuery);
    } else {
      return await this.fetchAllPagesOnline(searchQuery);
    }
  }

  async downloadExcel(): Promise<void> {
    this.isExporting = true;
    this.cdr.detectChanges();

    try {
      const allData = await this.getAllDataForExport();
      this.excelService.exportToExcel(allData, this.visibleColumns, this.menuName);
    } catch (err) {
      this.popupService.openModal(TriggerNames.error, err);
    } finally {
      this.isExporting = false;
      this.cdr.detectChanges();
    }
  }

  // ==================== FILTERS & PAGINATION ====================

  tableFilterValue(value: any, field: string): void {
    if (!value || (Array.isArray(value) && value.length === 0)) {
      delete this.filterValues[field];
    } else {
      this.filterValues[field] = value;
    }
    this.dataPagination.currentPage = 1;
    this.getAlldata();
  }

  onDateChanges(event: any): void {
    if (event?.startDate) this.dateFilter.startDate = event.startDate;
    if (event?.endDate) this.dateFilter.endDate = event.endDate;
  }

  topFilterSubmit(): void {
    if (this.dateFilter.startDate && this.dateFilter.endDate) {
      this.topFilterObject = { ...this.dateFilter };
      this.dataPagination.currentPage = 1;
      this.getAlldata();
    }
  }

  onPageChange(page: any): void {
    this.dataPagination.currentPage = page;
    this.getAlldata();
  }

  getPageNumbers(): (number | string)[] {
    const total = this.dataPagination.totalPages;
    const current = this.dataPagination.currentPage;
    const pages: (number | string)[] = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  }

  toggleOfflineMode(): void {
    this.forceLocalMode = !this.forceLocalMode;
    this.getAlldata();
  }

  trackByFn(index: number, item: any): any {
    return item._id || index;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}