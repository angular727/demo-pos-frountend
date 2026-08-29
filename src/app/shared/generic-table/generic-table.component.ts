// generic-table.component.ts
import { 
  Component, Input, Output, EventEmitter, OnInit, OnDestroy, 
  ElementRef, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef, 
  Inject, PLATFORM_ID, SimpleChanges, OnChanges 
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subscription, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Services
import { PopupService } from 'src/app/services/utilities/popup.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { SettingsService } from 'src/app/services/settings.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ShareDataService } from 'src/app/services/utilities/shareData.service';
import { AddEditPopupService } from 'src/app/services/utilities/add-edit-popup.service';
import { PdfMakeService } from 'src/app/services/utilities/pdf-make.service';
import { ExcelDownloadService } from 'src/app/services/utilities/excel.service';
import { LocalStorageService } from 'src/app/services/localStorage.service';
import { InventoryDbService } from 'src/app/services/simple-indexDB.service';

// Other imports
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { AdvanceFiltersComponent } from '../advance-filters/advance-filters.component';
import { LoadOrder } from 'src/app/shared/constant/pagination';
import { Role } from '../constant/roles';
import { MenuIds, ProductColumns } from '../constant/columns';
import { apiType } from '../constant/APIEndpoints';
import { TriggerNames } from '../constant/popupTriggers';
import { MenuIdsResolved } from 'src/app/services/utilities/utility.service';

@Component({
  selector: 'app-generic-table',
  templateUrl: './generic-table.component.html',
  styleUrls: ['./generic-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GenericTableComponent implements OnInit, OnChanges, OnDestroy {

  // ViewChild
  @ViewChild('scrollContainer') scrollContainer: ElementRef;

  // Inputs
  @Input() columns: Array<{header: string, field: string, type: string, searchable: boolean, getter: any, width: string, format?: any}> = [];
  @Input() footerData: any = [];
  @Input() tableId: string = 'default';
  @Input() options: any = {};
  @Input() apiEndpoint: string = '';
  @Input() extraParams: any = {};
  @Input() searchFields: Array<{name: string, label: string, type: string, searchable: boolean}> = [];

  // Outputs
  @Output() columnVisibilityChanged = new EventEmitter<string[]>();
  @Output() dataFound = new EventEmitter<any>();

  // Data properties
  data: any[] = [];
  visibleColumns: Array<{header: string, field: string, type: string, searchable: boolean, getter: any, width: string, format?: any}> = [];
  localStorageProducts: any = [];
  selectedRows: Set<any> = new Set();

  // Pagination
  dataPagination: any = {
    totalItems: 0,
    currentPage: 1,
    totalPages: null,
  };
  perpageData = 30;

  // Filter properties
  filterValues: any = {};
  topFilterObject: any = {};
  dateFilter: any = {
    startDate: '',
    endDate: ''
  };
  topFilterActive = false;

  // UI state
  showTableLoader = false;
  downloadingLoader = false;
  offlineData = false;
  forceLocalMode = false;
  activeContextMenuRow: any = null;
  viewMode: 'table' | 'card' = 'table';
  cardsPerRow: 1 | 2 = 1;
  selectedStyle: 'wrap' | 'ellipsis' | 'full' = 'ellipsis';
  selectedRow: any;
  selecteddata: any = [];
  totalComplaint: any = 0;

  // Legacy pagination (kept for compatibility)
  productPagination: any = {
    totalItems: 0,
    currentPage: 1,
    totalPages: null,
    data: []
  };

  // Type definitions
  typeOfdata = [
    { name: "Unassinged data", value: ['upload'], sHeading: "(Has not been processed yet)" },
    { name: "All Pending", value: ['matched', 'received'], sHeading: "(Tech Assigned - Pending Resolution)" },
    { name: "Vendor Approval Pending", value: ['resolved'], sHeading: "(Awaiting Vendor Approval)" },
    { name: "NCC Approval Pending", value: ['vendorAppr', 'onHold'], sHeading: "(Awaiting NCC Approvel)" },
    { name: "All Approved", value: ['nccByPass', 'nccClose', 'nccAppr'], sHeading: "(NCC Approved, Vendor Direct sent)" },
  ];

  // Settings
  tableSettings: any = {};
  selectedComplaitType: any;

  // User & Auth
  currentUser: any;
  getUserRole: any;

  // Constants
  readonly menuIds = MenuIds;
  readonly Math = Math;
  readonly loaderRows = Array.from({length: 15}, (_, i) => i + 1);
  
  readonly allTerritories = [
    {name: "Islamabad", value: 'Islamabad'},
    {name: "Faisalabad", value: 'Faisalabad'},
    {name: "Lahore", value: 'Lahore'},
    {name: "Karachi", value: 'Karachi'},
    {name: "Gujranwala", value: 'Gujranwala'},
    {name: "Rahim Yar Khan", value: 'Rahim Yar Khan'},
  ];

  readonly picsArr = [
    'beforePic', 'afterPic', 'shopPic', 'optionalPic', 'compressorPic', 
    'otherPartsPic', 'moreOtherPartsPic', 'servicePic', 'closeComplaintPic', 'gasLeakPic'
  ];

  readonly keyInformationFields = ['crmid'];
  readonly complaintDetailFields = ProductColumns.map(item => item.field);
  readonly resolutionFields = ProductColumns.map(item => item.field)
    .filter(field => !this.picsArr.includes(field));

  // Extra params for filtering
  extraParam: any = { status: ['nccAppr', 'nccByPass', 'nccClose'], recentlyResolved: true };

  // Destruction subject for cleanup
  private destroy$ = new Subject<void>();

  menuName: any;
  showCheckboxes: any = false;
  showSendComplaintBtn = false;

  constructor(
    private popupService: PopupService,
    private shareDataService: ShareDataService,
    private pdfMakeService: PdfMakeService,
    private genericService: GenericService,
    private autheService: AuthService,
    private excelService: ExcelDownloadService,
    private offcanvasService: NgbOffcanvas,
    private cdr: ChangeDetectorRef,
    private settingsService: SettingsService,
    private addEditPopupService: AddEditPopupService,
    private localStorage: LocalStorageService,
    private indexedDBService: InventoryDbService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.initializeComponent();
    this.setupSubscriptions();
    this.loadUserDetails();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.handleInputChanges(changes);
  }

  ngOnDestroy(): void {
    // Cleanup all subscriptions using destroy$ subject
    this.destroy$.next();
    this.destroy$.complete();
    this.selectedRows.clear();
  }

  // ==================== INITIALIZATION ====================

  private initializeComponent(): void {
    this.localStorageProducts = this.localStorage.getData('products') || [];
    this.setupInitialColumns();
    this.getAlldata();
    this.menuName = MenuIdsResolved[this.tableId]?.text;
    this.getUserRole = this.autheService.getUserRole();
  }

  private setupSubscriptions(): void {
    // Status subscription
    this.shareDataService.currentStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        if (status) {
          this.selectedRows.clear();
          this.getAlldata();
        }
      });

    // Table settings subscription
    this.settingsService.getTableSettings(this.tableId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        this.applyColumnSettings(settings);
      });

    // Global settings subscription
    this.settingsService.getGlobalSettings()
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        this.tableSettings = settings.styling;
        this.perpageData = this.tableSettings.perPage;
        this.applyTableStyles();
        this.cdr.detectChanges();
      });
  }

  private loadUserDetails(): void {
    this.autheService.getUserDetails()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.currentUser = res;
        },
        error: (err) => {
          this.popupService.openModal(TriggerNames.error, err);
        }
      });
  }

  private applyColumnSettings(settings: any): void {
    const visibleColumnFields = new Set(settings.visibleColumns);

    if (settings.columnOrder && settings.columnOrder.length > 0) {
      const orderMap = new Map(
        settings.columnOrder.map((field, index) => [field, index])
      );

      this.visibleColumns = this.columns
        .filter(col => visibleColumnFields.has(col.field))
        .sort((a, b) => {
          const orderA:any = orderMap.get(a.field) ?? Number.MAX_VALUE;
          const orderB:any = orderMap.get(b.field) ?? Number.MAX_VALUE;
          return orderA - orderB;
        });
    } else if (settings?.visibleColumns?.size === 0) {
      this.visibleColumns = this.columns.filter(col => col.field);
    } else {
      this.visibleColumns = this.columns
        .filter(col => visibleColumnFields.has(col.field));
    }

    this.cdr.detectChanges();
  }

  private handleInputChanges(changes: SimpleChanges): void {
    const extraParams = changes['extraParams']?.currentValue;
    const apiEndpoint = changes['apiEndpoint']?.currentValue;
    const options = changes['options']?.currentValue;

    if (options && Object.keys(options).length > 0) {
      if (options?.dateFilterReset) {
        this.resetDateFilters();
      }
      if (options?.getLocalData) {
        this.forceLocalMode = true;
      }
    }

    if (
      (extraParams && Object.keys(extraParams).length > 0) ||
      (apiEndpoint && apiEndpoint !== changes['apiEndpoint']?.previousValue)
    ) {
      this.getAlldata();
    }
  }

  private resetDateFilters(): void {
    this.dateFilter.startDate = '';
    this.dateFilter.endDate = '';
    delete this.topFilterObject.startDate;
    delete this.topFilterObject.endDate;
    this.getAlldata();
  }

  // ==================== DATA LOADING ====================

  async getAlldata(): Promise<void> {
    this.showTableLoader = true;
    this.updateFilterStatus();

    const searchQuery = {
      ...this.extraParams,
      ...this.filterValues,
      ...this.topFilterObject,
    };

    // OFFLINE MODE: Use IndexedDB
    if (!navigator.onLine || this.forceLocalMode) {
      await this.loadOfflineData(searchQuery);
      return;
    }

    // ONLINE MODE: Server request
    this.loadOnlineData(searchQuery);
  }

  private async loadOfflineData(searchQuery: any): Promise<void> {
    try {
      const result = await this.indexedDBService.getPaginatedSales(
        this.dataPagination.currentPage || 1,
        this.perpageData,
        searchQuery,
        this.tableSettings.sortOrder?.field || 'saleDate',
        this.tableSettings.sortOrder?.direction || 'desc'
      );

      this.updatePaginationData(result);
      this.offlineData = true;
    } catch (err) {
      console.error('IndexedDB sale load failed', err);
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
        next: (response: any) => {
          this.updatePaginationData(response);
        },
        error: (err) => {
          this.showTableLoader = false;
          this.popupService.openModal(TriggerNames.error, err);
          this.cdr.detectChanges();
        }
      });
  }

  private updatePaginationData(response: any): void {
    this.showTableLoader = false;

    if (!response.data?.length) {
      this.dataPagination.currentPage = 0;
      this.dataPagination.totalItems = 0;
      this.dataPagination.totalPages = 0;
      this.data = [];
    } else {
      this.dataPagination.currentPage = parseInt(response.page);
      this.dataPagination.totalItems = parseInt(response.totalItems);
      this.dataPagination.totalPages = parseInt(response.totalPages);
      this.data = response.data;
    }

    this.dataFound.emit({ ...response, topFilterObject: this.topFilterObject });
    this.cdr.detectChanges();
  }

  private updateFilterStatus(): void {
    this.topFilterActive = 
      Object.keys(this.filterValues).length > 0 || 
      Object.keys(this.topFilterObject).length > 0;
  }

  // ==================== FILTERING & PAGINATION ====================

  tableFilterValue(value: any, excelHeading: any): void {
    if (Array.isArray(value) && value.length === 0) {
      delete this.filterValues[excelHeading];
    } else if (excelHeading && value) {
      this.filterValues[excelHeading] = value;
    } else if (!value) {
      delete this.filterValues[excelHeading];
    }
    
    this.dataPagination.currentPage = 1;
    this.getAlldata();
  }

  onDateChanges(event: any): void {
    if (event?.startDate) {
      this.dateFilter.startDate = event.startDate;
    }
    if (event?.endDate) {
      this.dateFilter.endDate = event.endDate;
    }
  }

  topFilterSubmit(): void {
    if (this.dateFilter?.startDate && this.dateFilter?.endDate) {
      this.topFilterActive = true;
      this.topFilterObject = { ...this.dateFilter };
      this.dataPagination.currentPage = 1;
      this.getAlldata();
    } else {
      delete this.dateFilter?.startDate;
      delete this.dateFilter?.endDate;
    }
  }

  onPageChange(page: any): void {
    if (page < 1 || page > this.dataPagination.totalPages) {
      return;
    }
    this.dataPagination.currentPage = page;
    this.getAlldata();
  }

  getPageNumbers(): (number | string)[] {
    const currentPage = this.dataPagination.currentPage;
    const totalPages = this.dataPagination.totalPages;
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      for (let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  }

  // ==================== SELECTION ====================

  isSelected(row: any): boolean {
    return Array.from(this.selectedRows).some(selectedRow =>
      selectedRow._id === row._id
    );
  }

  toggleSelection(row: any, event: Event): void {
    event.stopPropagation();
    const existingRow = Array.from(this.selectedRows).find(selectedRow =>
      selectedRow._id === row._id
    );

    if (existingRow) {
      this.selectedRows.delete(existingRow);
    } else {
      this.selectedRows.add(row);
    }
  }

  toggleAllSelection(event: Event): void {
    event.stopPropagation();
    if (this.areAllSelected()) {
      this.selectedRows.clear();
    } else {
      this.selectedRows.clear();
      this.data.forEach(row => this.selectedRows.add(row));
    }
  }

  areAllSelected(): boolean {
    if (!this.data?.length) return false;

    return this.data.every(row =>
      Array.from(this.selectedRows).some(selectedRow =>
        selectedRow._id === row._id
      )
    );
  }

  isIndeterminate(): boolean {
    const selectedCount = this.selectedRows.size;
    return selectedCount > 0 && selectedCount < (this.data?.length || 0);
  }

  getSelectedIds(): string[] {
    return Array.from(this.selectedRows).map(row => row._id);
  }

  getSelecteddata(): any[] {
    return Array.from(this.selectedRows);
  }

  // ==================== EXPORT ====================

  export(): void {
    this.downloadingLoader = true;
    const selectedIds = this.getSelectedIds();

    if (selectedIds.length > 0) {
      this.exportSelected();
    } else {
      this.exportAll();
    }
  }

  private exportSelected(): void {
    const selecteddata = {
      data: this.getSelecteddata(),
      recentlyResolvedDownload: this.tableId === this.menuIds.recentResolve && 
                                this.getUserRole === Role.posAdmin
    };

    this.genericService
      .downloadSelectedInExcel(apiType.product, LoadOrder.loadOrder, selecteddata, ProductColumns)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => this.handleExportSuccess(blob, selecteddata.data),
        error: (error) => this.handleExportError(error)
      });
  }

  private exportAll(): void {
    const paramsObj = {
      ...this.extraParams,
      ...this.filterValues,
      ...this.topFilterObject
    };

    this.genericService
      .downloadInExcel(apiType.product, LoadOrder.loadOrder, paramsObj, ProductColumns)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => this.handleExportSuccess(blob),
        error: (error) => this.handleExportError(error)
      });
  }

  private handleExportSuccess(blob: Blob, selectedData?: any[]): void {
    if (isPlatformBrowser(this.platformId)) {
      if (selectedData) {
        this.data = this.data.filter(item => 
          !selectedData.some(selected => selected._id === item._id)
        );
      }

      this.downloadingLoader = false;
      this.cdr.markForCheck();

      const link = document.createElement('a');
      const url = window.URL.createObjectURL(blob);
      link.href = url;
      link.download = 'data.csv';
      link.click();
      window.URL.revokeObjectURL(url);
    }
  }

  private handleExportError(error: any): void {
    console.error('Download failed', error);
    this.downloadingLoader = false;
    this.cdr.markForCheck();
  }

  downloadExcel(): void {
    const name = MenuIdsResolved[this.tableId];
    const fileName = name?.text;
    this.excelService.exportToExcel(this.data, this.visibleColumns, fileName);
  }

  downloadPdf(): void {
    this.pdfMakeService.generatePdf(
      this.data,
      this.visibleColumns,
      'Product Inventory Report',
      'inventory-report'
    );
  }

  // ==================== UI HELPERS ====================

  toggleOfflineMode(): void {
    this.forceLocalMode = !this.forceLocalMode;
    this.getAlldata();
  }

  adjustColumns(): void {
    this.popupService.openModal(TriggerNames.settings, this.columns, this.tableId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result: any) => {
          // Handle result if needed
        }
      });
  }

  openAdvancedFilters(): void {
    const offcanvasRef = this.offcanvasService.open(AdvanceFiltersComponent, {
      position: 'end'
    });

    offcanvasRef.componentInstance.columns = this.columns;
    offcanvasRef.componentInstance.filters = this.extraParams;

    offcanvasRef.result.then((result) => {
      if (result) {
        // Handle result
      }
    }).catch(() => {
      // Handle dismissal
    });
  }

  openModal(options: any): void {
    this.popupService.openModal(options.triggerName, null, options.message)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (res?.data?._id) {
            this.getAlldata();
          }
        }
      });
  }

  protected applyTableStyles(): void {
    const tableContainer = document.querySelector('.table-container') as HTMLElement;
    if (!tableContainer) return;

    tableContainer.classList.remove('responsive-table', 'full-text-table', 'wrap-text-table');

    if (this.tableSettings.tableResposive) {
      tableContainer.classList.add('responsive-table');
    }
    if (this.tableSettings.tableFullText) {
      tableContainer.classList.add('full-text-table');
    }
    if (this.tableSettings.tableWrap) {
      tableContainer.classList.add('wrap-text-table');
    }
  }

  onContextMenuOpen(row: any): void {
    this.activeContextMenuRow = row._id;
  }

  onContextMenuClose(): void {
    this.activeContextMenuRow = null;
  }

  // ==================== FIELD HELPERS ====================

  hasKeyInformationFields(): boolean {
    return this.visibleColumns.some(col => this.keyInformationFields.includes(col.field));
  }

  hasComplaintDetailsFields(): boolean {
    return this.visibleColumns.some(col => this.complaintDetailFields.includes(col.field));
  }

  hasResolutionFields(): boolean {
    return this.visibleColumns.some(col => this.resolutionFields.includes(col.field));
  }

  hasImages(row: any): boolean {
    return this.visibleColumns.some(col =>
      col.type === 'image' && row[col.field]?.url
    );
  }

  // ==================== TRACK BY ====================

  trackByFn(index: number, item: any): any {
    return item._id || index;
  }

  // ==================== UNUSED/LEGACY (can be removed if confirmed) ====================
  
  // Note: The following methods appear unused but are kept for backward compatibility
  // Remove them if confirmed they're not needed:
  
  sendAutomatically(): void {
    const data = this.getSelecteddata();
    if (data.length > 0) {
      this.addEditPopupService.sendAutomatically(data);
    } else {
      this.popupService.openModal(TriggerNames.error, 'Please select atleast one record');
    }
  }

  sendManual(): void {
    const data = this.getSelecteddata();
    if (data.length > 0) {
      this.popupService.openModal(TriggerNames.selectTech, data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.getAlldata();
          }
        });
    } else {
      this.popupService.openModal(TriggerNames.error, 'Please select atleast one record');
    }
  }

  onComplaintType(): void {
    let uniqueArray;
    let queryArr = [];
    
    for (let i of this.selectedComplaitType) {
      queryArr = [...i, ...queryArr];
      uniqueArray = Array.from(new Set(queryArr));
    }
    
    if (uniqueArray?.length > 0) {
      this.topFilterObject.status = uniqueArray;
    } else {
      delete this.topFilterObject.status;
    }
    
    this.dataPagination.currentPage = 1;
    this.getAlldata();
  }

  onActionCompleted(options: any): void {
    // Implementation if needed
  }

  onSearch(field: string, event: any): void {
    // Implementation if needed
  }

  setupInitialColumns(): void {
    // This is called in setupSubscriptions now
  }


//   isUrdu: boolean = false;

// toggleLanguage() {
//   this.isUrdu = !this.isUrdu;
// }

arrayBreakDown(row: string, column: any): any {

  const splitPrtoperty = column.field?.split('.') || [];

  if (splitPrtoperty.length > 1) {
    return row[splitPrtoperty[0]][0][splitPrtoperty[1]]
  }

}

}