import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { PopupService } from 'src/app/services/utilities/popup.service';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { matchReceivedAmountValidator, quantityValidator } from '../sale-shared/add-sale-validators';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { FileUpload, UploadService } from 'src/app/services/upload-service/upload.service';
import { SharedDataService } from '../sale-shared/dataShare.service';
import { SaleCalculationsService } from '../sale-shared/calculation.service';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { InvoiceService } from 'src/app/services/utilities/invoice-pdf.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { LocalStorageService } from 'src/app/services/localStorage.service';
import { generateShortInvoice } from 'src/app/services/utilities/utility.service';
import { InventoryDbService } from 'src/app/services/simple-indexDB.service';
import { StorageKeys } from 'src/app/shared/constant/storage-keys';

@Component({
  selector: 'app-add-sale',
  templateUrl: './add-sale.component.html',
  styleUrls: ['./add-sale.component.scss']
})
export class AddSaleComponent implements OnInit, OnDestroy {
  @ViewChild('barcodeInput') barcodeInput: ElementRef;

  productForm: FormGroup;
  private destroy$ = new Subject<void>();
  
  options: any[] = [];
  customers: any[] = [];
  paymentAccounts: any[] = [];
  products: any[] = [];
  
  editMode = false;
  onlineOrderEditMode = false;
  isAddbuttonDisabled = true;
  updateLedger = true;
  
  selectedFile: FileUpload;
  totalPriceAfterDiscount = 0;
  subTotal = 0;
  totalDiscount = 0;
  previouseSale: any = {};
  selectedItems: any;
  
  oldQuantity: any;
  oldTotalprice: any;
  oldPrice: any;
  updateId: any;
  productId: any;
  idDta: any;
  orderNo: string;
  
  imageUrlEvent: any;
  imageUrls: any;
  uploadProgress: number = 0;
  
  dateFormatter = new DateFormat();
  defaultCustomer: any;
  editSale: any;
  locationData: any;
  storageKeys = StorageKeys;
  allCustomers: any[] = [];
  private audioContext: AudioContext;

  constructor(
    private fb: FormBuilder,
    private uploadService: UploadService,
    private authService: AuthService,
    private invoicePDf: InvoiceService,
    private localstorageService: LocalStorageService,
    private genericService: GenericService,
    private sharedDataService: SharedDataService,
    private popupService: PopupService,
    private router: Router,
    private saleCalculationsService: SaleCalculationsService,
    private route: ActivatedRoute,
    private indexedDBService: InventoryDbService
  ) {}

  ngOnInit(): void {
    if (navigator.onLine) {
      this.syncPendingSales();
      this.fetchLatestStockFromServer();
    }
      window.addEventListener('online', () => {
    console.log('Internet Connected! Syncing pending sales...');
    this.syncPendingSales();
  });
    this.createForm();
    this.onFormInit();
    this.loadDefaultCustomer();

// ....................................online order edit ke liye patch karna................................
 const draftItems = history.state.draftItems; 
  if (draftItems && draftItems.length > 0) {
    this.patchDataByBarcodes(draftItems);
  }
// ....................................online order edit ke liye patch karna................................

  }

  ngAfterViewInit(): void {
    setTimeout(() => this.barcodeInput?.nativeElement?.focus(), 100);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.sharedDataService.clearSaleData();
    this.audioContext?.close();
  }

  private loadDefaultCustomer(): void {
    this.authService.getUserDetails()
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        if (user) {
          this.allCustomers = this.localstorageService.getData('walkingCustomer');
          this.defaultCustomer = this.allCustomers.find((customer: any) => customer.name === 'Walking');
          if (this.defaultCustomer) {
            this.productForm.patchValue({ customerRef: this.defaultCustomer });
          }
        }
      });
  }

  createForm(): void {
    this.productForm = this.fb.group({
      saleDetail: this.fb.array([]),
      invoiceNo: [''],
      orderNo: [''],
      customerRef: ['', [Validators.required]],
      balanceSummary: [''],
      paymentMethod: ['', Validators.required],
      accountType: [''],
      accountNumber: [''],
      paymentMadeBy: [''],
      subTotal: [''],
      totalDiscount: [''],
      totalAfterDiscount: [''],
      grandTotal: [''],
      receivedAmount: ['', Validators.required],
      notes: [''],
      remainingAmount: [''],
      outstandingBalance: [''],
      saleDate: [this.dateFormatter.fromISOString(new Date().toISOString()), Validators.required],
      updateLedger: [true],
      onlineOrder: [false],
      withImage: [false],
      barcode: ['']
    }, { validator: matchReceivedAmountValidator() });

    this.loadPaymentAccounts();
  }

  loadPaymentAccounts(): void {
    this.paymentAccounts = this.localstorageService.getData(this.storageKeys.paymentAccount) || [];
    
    if (this.paymentAccounts.length > 0 && !this.orderNo) {
      const defaultPayment = this.paymentAccounts.find(data => data.accountType === 'Cash');
      if (defaultPayment) {
        this.productForm.get('paymentMethod').setValue(defaultPayment);
      }
    }
  }

  onFormInit(): void {
    this.setupFormSubscriptions();
    
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(async params => {
        this.orderNo = params.get('id');
        if (this.orderNo) {
          this.editMode = true;
          await this.onEditPatch();
          this.loadCustomerForEditMode();
        }
      });
  }

  loadCustomerForEditMode(): void {
    const customerRef = this.productForm.get('customerRef').value?._id;
    if (!customerRef) return;
  }

  setupFormSubscriptions(): void {
    this.productForm.get('receivedAmount').valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.calculateTotals());
  }

  onCustomerSearch(search: { term: string }): void {
    const searchTerm = search.term?.trim();
    if (!searchTerm) {
      this.customers = [];
      return;
    }
    this.customers = this.allCustomers.filter(customer => customer.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }

  onCustomerSelect(event: any): void {
    if (!event?._id) return;

    this.genericService.getAllWithQuery(apiType.transactionSummary, {
      entityType: 'Customer',
      entityId: event._id
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (summary: any) => {
          if (summary?.success) {
            this.productForm.patchValue({
              balanceSummary: summary.data,
              outstandingBalance: summary.data.balance
            });
            this.calculateTotals();
          }
        }
      });
  }

  get saleDetail(): FormArray {
    return this.productForm.get('saleDetail') as FormArray;
  }

  createProduct(): FormGroup {
    return this.fb.group({
      batchNumber: ['', Validators.required],
      batchDetails: ['', Validators.required],
      productRef: ['', Validators.required],
      totalUnits: [''],
      allquantity: [''],
      saleQuantity: ['', [Validators.required, Validators.min(1), quantityValidator()]],
      salePrice: [null, [Validators.required, Validators.pattern(/^\d+(\.\d{1,20})?$/)]],
      saleDiscount: [''],
      unitDiscount: [0],
      editQuantity: [0],
      totalPrice: ['', [Validators.required, Validators.min(0)]],
      description: [''],
      stockBarCode: [''],
      crossSign: [''],
      topLeft: [''],
      productName: [''],
      ProductsNameurdu: [''],
      productId: [''],
      topRight: [''],
      bottomLeft: [''],
      bottomRight: [''],
      images: [''],
      previouseSale: [''],
      withImage: [false],
      locations: []
    });
  }

setupValueChangesSubscription(control: AbstractControl): void {
  if (!(control instanceof FormGroup)) return;

  const quantityControl = control.get('saleQuantity');
  const discountControl = control.get('saleDiscount');
  const unitDiscountControl = control.get('unitDiscount');

  // 1. Jab Quantity badle -> Total Discount update karo
  quantityControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((qty) => {
    const unitDisc = unitDiscountControl.value || 0;
    // Quantity badhne par discount barhao
    discountControl.setValue(unitDisc * (qty || 0), { emitEvent: false });
    this.calculateTotals();
  });

  // 2. Jab manual Discount likhein -> 1 item ka discount (unitDiscount) nikal lo
  discountControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((totalDisc) => {
    const qty = quantityControl.value || 1; // Kam az kam 1 rakhein taake division sahi ho
    const calculatedUnitDisc = (totalDisc || 0) / qty;
    unitDiscountControl.setValue(calculatedUnitDisc, { emitEvent: false });
    this.calculateTotals();
  });

  control.get('salePrice').valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
    this.calculateTotals();
  });
}

  onSalePriceChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();
    const numericValue = parseFloat(value);

    this.productForm.get('salePrice')?.setValue(
      isNaN(numericValue) ? null : numericValue,
      { emitEvent: false }
    );
  }

  updateCrossSignValue(productIndex: number, event: any): void {
    if (this.notAllowd(event)) return;

    const productArray = this.productForm.get('saleDetail') as FormArray;
    const product = productArray.at(productIndex);
    const crossSign = product.get('crossSign').value;

    if (crossSign) {
      const topLeft = product.get('topLeft').value;
      const topRight = product.get('topRight').value;
      const bottomLeft = product.get('bottomLeft').value;
      const bottomRight = product.get('bottomRight').value;

      const concatenatedValue = [topLeft, topRight, bottomLeft, bottomRight].join('');
      product.get('saleQuantity').setValue(concatenatedValue.length);
    }
    this.calculateTotals();
  }

  notAllowd(event: any): boolean {
    if (!event?.target) return false;
    const originalValue = event.target.value;
    event.target.value = originalValue.replace(/[+\-]/g, '');
    return originalValue !== event.target.value;
  }

  calculateTotals(): void {
    const products = this.productForm.getRawValue();
    const sale:any = this.saleCalculationsService.calculateTotals(products);
    this.productForm.patchValue(sale, { emitEvent: false });
  }

addProduct(selectedProduct?: any, editMode?: boolean): void {
    if (!selectedProduct) return;

    const saleDetailFormArray = this.productForm.get('saleDetail') as FormArray;
    const newProduct = this.createProduct();
    this.setupValueChangesSubscription(newProduct);
    // const finalSalePrice = this.getEffectivePrice(selectedProduct, !!editMode);

    let finalBatchDetails = [];
    let finalTotalInventory = 0;

    if (editMode) {
      finalBatchDetails = selectedProduct.batchDetails;
      finalTotalInventory = selectedProduct.totalInventory || selectedProduct.totalUnits || 0;

      if (selectedProduct.batchNumber) {
  this.indexedDBService.getStockByBatchNumber(selectedProduct.batchNumber).then((latestStock: any) => {
    if (latestStock) {
      const currentRealStock = latestStock.totalInventory;

      // CHANGE HERE: Current stock + Jo quantity already sale main hai usko jama karein
      const totalAvailableForEdit = currentRealStock + (selectedProduct.saleQuantity || 0);
      
      newProduct.patchValue({
        totalUnits: totalAvailableForEdit, // 86 + 1 = 87 yahan set hoga
        allquantity: totalAvailableForEdit,
        batchDetails: Array.isArray(finalBatchDetails) ? finalBatchDetails : [latestStock]
      });
    }
  });
}
    }  else if (!editMode) {
      this.indexedDBService.getStocksByProductId(selectedProduct.productId).then((data: any) => {
        if (data?.length) {
          const totalInventory = data.reduce((sum, item) => sum + (item.totalInventory || 0), 0);
          
          newProduct.patchValue({ 
            batchDetails: data, 
            totalUnits: totalInventory,
            allquantity: totalInventory 
          });
        }
      });
      finalTotalInventory = selectedProduct.totalInventory || selectedProduct.totalUnits || 0;
    } else {
      finalBatchDetails = selectedProduct.batchDetails;
      finalTotalInventory = selectedProduct.totalInventory || selectedProduct.totalUnits;
    }

    newProduct.patchValue({
      productRef: selectedProduct.productRef,
      saleQuantity: editMode ? selectedProduct.saleQuantity : 1,
      editQuantity: editMode ? selectedProduct.saleQuantity : 0,
      // salePrice: finalSalePrice, 
      salePrice: selectedProduct.salePrice,
      crossSign: selectedProduct.productRef?.crossSign,
      topLeft: selectedProduct.topLeft,
      topRight: selectedProduct.topRight,
      bottomLeft: selectedProduct.bottomLeft,
      bottomRight: selectedProduct.bottomRight,
      saleDiscount: selectedProduct.saleDiscount || 0,
      description: selectedProduct?.description,
      stockBarCode: selectedProduct.stockBarCode,
      productName: selectedProduct.productRef?.name,
      ProductsNameurdu: selectedProduct.productRef?.ProductsNameurdu,
      productId: selectedProduct.productRef?.productId,
      batchNumber: selectedProduct.batchNumber, 
      
      totalUnits: finalTotalInventory,
      allquantity: finalTotalInventory, 
      
      batchDetails: finalBatchDetails,
      images: editMode ? selectedProduct.images : selectedProduct.productRef?.images
    });

    saleDetailFormArray.insert(0, newProduct);
    this.calculateTotals();
  }

  removeProduct(index: number): void {
    this.saleDetail.removeAt(index);
    this.calculateTotals();
  }

 
groupStocksByProduct(stocks: any[]): any[] {
  const groups: { [key: string]: any } = {};

  stocks.forEach(item => {
    const id = item.productId || (item.productRef?._id || item.productRef);
    
    if (!groups[id]) {
      groups[id] = { 
        ...item, 
        totalInventory: 0, 
        saleQuantity: 0, 
        batchDetails: [], 
        locations: [] 
      };
    }
    
    groups[id].totalInventory += (item.totalInventory || 0);
    groups[id].saleQuantity += (item.saleQuantity || 0); 
    if (item.batchDetails) {
      const itemBatches = Array.isArray(item.batchDetails) ? item.batchDetails : [item.batchDetails];
      groups[id].batchDetails.push(...itemBatches);
    } else {
      groups[id].batchDetails.push(item);
    }
    
    if (item.locations && Array.isArray(item.locations)) {
      groups[id].locations = [...groups[id].locations, ...item.locations];
    }
  });

  return Object.values(groups);
}
  onSearch(search: { term: string }, barcode?: boolean): void {
    const searchTerm = search.term?.trim();
    
    if (!searchTerm) {
      this.options = [];
      return;
    }

    this.indexedDBService.searchStocks(searchTerm).then((results) => {
      const groupedResults = results?.length ? this.groupStocksByProduct(results) : [];

      this.options = groupedResults.map((item: any) => ({
        ...item,
        productName: item.productRef?.name,
        ProductsNameurdu: item.productRef?.ProductsNameurdu,
        barcode: item.productRef?.barcode
      }));
    });
  }


  onProductSelect(selectedProduct: any, index?: number): void {
  if (!selectedProduct) return;

  if (selectedProduct.totalInventory <= 0) {
    this.playErrorSound();
    alert(`Out of Stock: "${selectedProduct.productRef?.name || selectedProduct.productName}" ka stock khatam hai!`);
    return; 
  }

  const saleDetailFormArray = this.productForm.get('saleDetail') as FormArray;
  const productRefId = selectedProduct.productRef?._id || selectedProduct.productRef;
  
  for (let i = 0; i < saleDetailFormArray.controls.length; i++) {
    const productGroup = saleDetailFormArray.at(i) as FormGroup;
    const existingProductRefId = productGroup.get('productRef')?.value?._id || productGroup.get('productRef')?.value;
    
    if (existingProductRefId && productRefId && existingProductRefId === productRefId) {
      const currentQuantity = productGroup.get('saleQuantity')?.value || 0;
      const totalAvailable = selectedProduct.totalInventory;

      if (currentQuantity >= totalAvailable) {
        this.playErrorSound();
        alert(`Limit Reached: Is product ka sirf ${totalAvailable} stock mojud hai.`);
        return; 
      }

      const newQty = currentQuantity + 1;
      const unitDisc = productGroup.get('unitDiscount')?.value || 0;
      productGroup.get('saleQuantity')?.setValue(newQty);
      productGroup.get('saleDiscount')?.setValue(unitDisc * newQty);

      this.calculateTotals();
      return;
    }
  }

  this.addProduct(selectedProduct);
}



  async onSubmit(image?: boolean): Promise<void> {
    this.productForm.patchValue({ withImage: !!image });

    const dateValue = this.productForm.get('saleDate')?.value;
    if (dateValue) {
      const isoDate = this.dateFormatter.convertNgbDateToISOString(dateValue);
      this.productForm.patchValue({ saleDate: isoDate });
    }

    const saleDetail = this.processSaleFIFO(this.productForm.value.saleDetail);
    const sale = { ...this.productForm.value, saleDetail };
    const saleCalculation: any = this.saleCalculationsService.calculateTotals(sale);

    if (this.editMode && this.orderNo && !this.onlineOrderEditMode) {
      await this.handleEditSubmit(saleCalculation);
    } else {
      await this.handleCreateSubmit(saleCalculation);
    }
  }

  private async handleEditSubmit(saleCalculation: any): Promise<void> {
    if (!this.editSale?._id && navigator.onLine) {
      const getSaleFromServer: any = await this.genericService
        .getAllWithQuery(apiType.sale, { orderNo: this.orderNo })
        .toPromise();
      saleCalculation._id = getSaleFromServer?.[0]?._id;
    } else {
      saleCalculation._id = this.editSale._id;
    }

    await this.syncStockForEditedSale(this.editSale, saleCalculation);
    await this.indexedDBService.saveSale(saleCalculation);
    this.invoicePDf.generatePDF(saleCalculation);
    this.resetForm();

    if (navigator.onLine) {
      this.syncPendingSales();
    }
  }

  private async handleCreateSubmit(saleCalculation: any): Promise<void> {
    // const invoiceNo = generateShortInvoice();
    const invoiceNo = await this.generateUniqueOrderNo(); 
    // const invoiceNo = '32-7717615';
    saleCalculation.orderNo = invoiceNo;

    await this.indexedDBService.saveSale(saleCalculation);
    this.deductStockLocally(saleCalculation);
    this.invoicePDf.generatePDF(saleCalculation);
    this.resetForm();

    if (navigator.onLine) {
      this.syncPendingSales();
    }
  }

  // --- FIXED HELPER: Passes full batch object to server to prevent unitPrice error ---

flattenSaleDetailsForServer(saleDetails: any[]): any[] {
  const flattened = [];
  
  for (const item of saleDetails) {
    if (item.batchDetails && Array.isArray(item.batchDetails) && item.batchDetails.length > 0) {
      for (const batch of item.batchDetails) {
        flattened.push({
          ...item,
          batchDetails: batch, 
          batchNumber: batch.batchNumber || item.batchNumber,
          saleQuantity: batch.deductedQuantity || item.saleQuantity,
          totalPrice: batch.totalPrice || item.totalPrice,
          purchasePrice: batch.unitPrice || item.purchasePrice || item.unitPrice
        });
      }
    } else {
      // Agar batch details nahi hain, tab bhi item ko backend lazmi bhejo
      flattened.push({ ...item });
    }
  }
  return flattened;
}


async syncPendingSales(): Promise<void> {
  if (!navigator.onLine) {
    console.log('No internet connection. Keeping sales as pending.');
    return;
  }

  const pending = await this.indexedDBService.getPendingSales();

  for (const sale of pending) {
    try {
      let saleToServer = { ...sale, syncStatus: 'synced' };
      
      if (saleToServer.saleDetail) {
         saleToServer.saleDetail = this.flattenSaleDetailsForServer(saleToServer.saleDetail);
      }

      let response: any;

      if (sale.localAction === 'create' && !sale?._id) {
        
        const serverCheck: any = await this.genericService
          .getAllWithQuery(apiType.sale, { orderNo: sale.orderNo }).toPromise();

if (serverCheck && serverCheck.length > 0) {
  const s = serverCheck[0]; 
  
  const localCustId = (sale.customerRef as any)?._id || sale.customerRef;
  const serverCustId = (s.customerRef as any)?._id || s.customerRef;

  const serverDateStr = s.saleDate?.toString()?.substring(0, 10);
  const localDateStr = sale.saleDate?.toString()?.substring(0, 10);

  // --- Naya Hal: Dono taraf ki kul quantity (Units) jama karein ---
  const serverTotalQty = s.saleDetail?.reduce((acc: number, item: any) => acc + (item.saleQuantity || 0), 0);
  const localTotalQty = sale.saleDetail?.reduce((acc: number, item: any) => acc + (item.saleQuantity || 0), 0);

  // Ab matching mein Length ke bajaye Total Quantity check karein
  if (s.grandTotal === sale.grandTotal && 
      serverCustId === localCustId && 
      serverDateStr === localDateStr &&
      serverTotalQty === localTotalQty) { // <-- Ye har haal mein match hoga
    
    console.log(`Order ${sale.orderNo} batches ke bawajood match ho gaya!`);
    await this.indexedDBService.markSaleAsSynced(sale.orderNo, s);
    continue; 
  }
}

        response = await this.genericService.create(apiType.sale, saleToServer).toPromise();
      } 
      else if (sale._id) {
        response = await this.genericService.updateById(apiType.sale, saleToServer, saleToServer._id).toPromise();
      }

      if (response) {
        console.log(`Server Response (Order: ${sale.orderNo}):`, response);
        await this.indexedDBService.markSaleAsSynced(sale.orderNo, response);
      }

    } catch (err: any) {
      // Aapka purana catch block as it is rahega
      console.log('Asli Error Object:', err); 
      if (err.error) {
        const msg = err.error.error || err.error.message;
        await this.indexedDBService.markSaleAsFailed(sale.orderNo, msg);
      } else {
        await this.indexedDBService.markSaleAsFailed(sale.orderNo, err.message || 'Unknown');
      }
    }
  }
}


  async syncStockForEditedSale(originalSale: any, newSale: any): Promise<void> {
    const originalMap = new Map<string, { batchNumber: string; quantity: number }>();
    const newMap = new Map<string, { batchNumber: string; quantity: number }>();

    if (originalSale?.saleDetail) {
      for (const item of originalSale.saleDetail) {
        if (item.batchDetails && Array.isArray(item.batchDetails)) {
          for (const batch of item.batchDetails) {
            originalMap.set(batch.batchNumber, {
              batchNumber: batch.batchNumber,
              quantity: batch.deductedQuantity || batch.saleQuantity || 0
            });
          }
        } else {
          originalMap.set(item.batchNumber, {
            batchNumber: item.batchNumber,
            quantity: item.saleQuantity || 0
          });
        }
      }
    }

    for (const item of newSale.saleDetail || []) {
      if (item.batchDetails && Array.isArray(item.batchDetails)) {
        for (const batch of item.batchDetails) {
           newMap.set(batch.batchNumber, {
             batchNumber: batch.batchNumber,
             quantity: batch.deductedQuantity || batch.saleQuantity || 0
           });
        }
      } else {
         newMap.set(item.batchNumber, {
           batchNumber: item.batchNumber,
           quantity: item.saleQuantity || 0
         });
      }
    }

    for (const [batchNumber, orig] of originalMap) {
      const newItem = newMap.get(batchNumber);

      if (!newItem) {
        await this.returnStock(batchNumber, orig.quantity);
      } else if (newItem.quantity < orig.quantity) {
        await this.returnStock(batchNumber, orig.quantity - newItem.quantity);
      }
    }

    for (const [batchNumber, newItem] of newMap) {
      const orig = originalMap.get(batchNumber);

      if (!orig) {
        await this.deductStock(batchNumber, newItem.quantity);
      } else if (newItem.quantity > orig.quantity) {
        await this.deductStock(batchNumber, newItem.quantity - orig.quantity);
      }
    }
  }

  async deductStockLocally(saleCalculation: any): Promise<void> {
    for (const item of saleCalculation.saleDetail) {
      if (item.batchDetails && Array.isArray(item.batchDetails)) {
        for (const batch of item.batchDetails) {
          await this.deductStock(batch.batchNumber, batch.deductedQuantity);
        }
      } else {
        await this.deductStock(item.batchNumber, item.saleQuantity);
      }
    }
  }

  private async deductStock(batchNumber: string, quantity: number): Promise<void> {
    if (quantity <= 0) return;
    
    const stock = await this.indexedDBService.getStockByBatchNumber(batchNumber);
    if (stock) {
      stock.totalInventory -= quantity;
      stock.totalUnits -= quantity;
      await this.indexedDBService.addOrUpdateStock(stock);
    }
  }

private async returnStock(batchNumber: string, quantity: number): Promise<void> {
    if (quantity <= 0) return;
    
    // Batch number ko trim zaroor karein taakay space ka masla na ho
    const cleanBatch = batchNumber ? batchNumber.trim() : '';
    if (!cleanBatch) return;

    const stock = await this.indexedDBService.getStockByBatchNumber(cleanBatch);
    
    if (stock) {
      stock.totalInventory += quantity;
      
      // Ye line zaroori hai, kyun ke UI 'totalUnits' check karta hai
      stock.totalUnits = (stock.totalUnits || 0) + quantity; 
      
      await this.indexedDBService.addOrUpdateStock(stock);
      console.log('Stock Returned Locally:', cleanBatch, quantity); // Debugging ke liye
    } else {
      console.warn('Stock NOT found for return:', cleanBatch);
    }
  }

  updateStatus(orderNo: string): void {
    if (!orderNo || !this.onlineOrderEditMode) return;

    this.genericService.updateById(apiType.onlineOrder, { orderStatus: 'completed' }, orderNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  onImageUpload(imageURLs: any, index: number): void {
    const formArray = this.productForm.get('saleDetail') as FormArray;
    const productFormGroup = formArray.at(index) as FormGroup;

    if (!productFormGroup) return;

    const images = productFormGroup.get('images')?.value || [];
    const urls = Array.isArray(images) ? [...images] : [];

    if (Array.isArray(imageURLs)) {
      urls.push(...imageURLs);
    } else {
      urls.push(imageURLs);
    }

    productFormGroup.patchValue({ images: urls });
  }

  onFileSelected(event: any, index: number): void {
    const files: FileList = event.target.files;
    if (!files?.length) return;

    const fileUpload: FileUpload = {
      file: files[0],
      url: '',
      key: '',
      name: files[0].name
    };

    this.onUpload(fileUpload, index);
  }

  onUpload(selectedFile: FileUpload, index: number): void {
    if (!selectedFile) return;

    this.uploadService.pushFileToStorage(selectedFile)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ progress, downloadURL }) => {
          if (progress) {
            this.uploadProgress = progress;
          }
          if (downloadURL) {
            const formArray = this.productForm.get('saleDetail') as FormArray;
            const productFormGroup = formArray.at(index) as FormGroup;
            productFormGroup?.patchValue({ images: [downloadURL] });
          }
        },
        error: () => {},
        complete: () => this.uploadProgress = 0
      });
  }

  removeImage(index: number): void {
    this.imageUrls?.splice(index, 1);
  }
  
  showLoader = false;
// ........................................................

async onEditPatch(): Promise<void> {
  const getUrl = this.router.url;
  let selectedApiType = apiType.sale;

  if (getUrl.includes('online-order')) {
    selectedApiType = apiType.onlineOrder;
    this.onlineOrderEditMode = true;
  }

  if (!this.orderNo || !this.editMode) return;

  this.showLoader = true;
  console.log("--- Edit Mode Start ---");
  console.log("Order No:", this.orderNo);

  try {
    let sale: any = null;

    // 1. Data load karna
    const localSale = await this.indexedDBService.getSaleByOrderNo(this.orderNo);
    if (localSale) {
      sale = localSale;
    }

    if (!sale && navigator.onLine) {
      const response: any = await this.genericService
        .getPaginatedWithQuery(selectedApiType, 1, 1, { orderNo: this.orderNo })
        .toPromise();
      if (response?.data?.[0]?._id) {
        sale = response.data[0];
      }
    }

    if (!sale) {
      console.error("Sale data nahi mila!");
      this.showLoader = false;
      return;
    }

    console.log("Sale Data Mil Gaya:", sale);
    this.editSale = sale;

    // 2. Simple fields patch karna
    const saleDate = this.dateFormatter.fromISOString(this.editSale.saleDate);
    this.productForm.patchValue({
      ...this.editSale,
      saleDate: saleDate
    }, { emitEvent: false });

    // 3. Products (FormArray) ko bharna
// onEditPatch ke andar Step 3 ko replace karein:
const productsArray = this.productForm.get('saleDetail') as FormArray;
productsArray.clear();

if (this.editSale.saleDetail) {
  console.log("Products Grouping and Patching...");
  
  // Pehle products ko group karein taake batches merge ho jayen
  const groupedItems = this.groupStocksByProduct(this.editSale.saleDetail);
  
  // Phir unhein UI mein add karein
  // [...groupedItems].reverse().forEach((product: any) => {
  groupedItems.forEach((product: any) => {
    this.addProduct(product, true);
  });
}

    // 4. DROPDOWN FIX (Timing ka masla hal karne ke liye 300ms ka wait)
    setTimeout(() => {
      console.log("--- Dropdowns Patching Start ---");

      // Customer Dropdown Fix
      if (this.editSale.customerRef) {
        // Customer ki ID match karna
        const customerId = this.editSale.customerRef._id || this.editSale.customerRef;
        const matchedCustomer = this.allCustomers.find(c => c._id === customerId);
        
        console.log("Matched Customer:", matchedCustomer);
        
        if (matchedCustomer) {
          this.customers = [matchedCustomer]; // Dropdown ki list update ki
          this.productForm.get('customerRef').setValue(matchedCustomer);
        } else {
          console.warn("Customer list mein nahi mila, ID check karein:", customerId);
        }
      }

      // Payment Account Dropdown Fix
      if (this.editSale.paymentMethod) {
        const paymentId = this.editSale.paymentMethod._id || this.editSale.paymentMethod;
        const matchedAccount = this.paymentAccounts.find(acc => acc._id === paymentId);
        
        console.log("Matched Account:", matchedAccount);
        
        if (matchedAccount) {
          this.productForm.get('paymentMethod').setValue(matchedAccount);
        } else {
          console.warn("Payment Account list mein nahi mila, ID check karein:", paymentId);
        }
      }

      this.calculateTotals();
      console.log("--- Final Form Value ---", this.productForm.value);
    }, 300);

  } catch (error) {
    console.error("Edit Patch Mein Masla Aaya:", error);
  } finally {
    this.showLoader = false;
  }
}



















  

// ...................................................................................
  addToQuantities(items: any[], addValue: number): any[] {
    items.sort((a, b) => a.quantity - b.quantity);
    let remainingToAdd = addValue;

    for (const item of items) {
      if (remainingToAdd <= 0) break;
      item.quantity += remainingToAdd;
      remainingToAdd = 0;
    }

    return items.filter(item => item.quantity > 0);
  }

  logImageUrl(imageUrl: string): void {
    this.popupService.openModal(TriggerNames.image, { src: imageUrl })
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  addCustomer(): void {
    const options = {
      showButton: true,
      buttonText: 'Add Customer',
      triggerName: TriggerNames.addCustomer,
      message: 'Add Customer'
    };

    this.popupService.openModal(options.triggerName, options)
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  resetForm(): void {
    this.productForm.reset({
      saleDetail: [],
      customerRef: this.defaultCustomer || '',
      balanceSummary: '',
      paymentMethod: '',
      accountType: '',
      accountNumber: '',
      paymentMadeBy: '',
      subTotal: '',
      totalDiscount: '',
      totalAfterDiscount: '',
      grandTotal: '',
      receivedAmount: '',
      notes: '',
      remainingAmount: '',
      outstandingBalance: '',
      saleDate: this.dateFormatter.fromISOString(new Date().toISOString()),
      updateLedger: true,
      onlineOrder: false,
      withImage: false,
      barcode: ''
    });

    const saleDetailArray = this.productForm.get('saleDetail') as FormArray;
    saleDetailArray.clear();

    this.loadPaymentAccounts();
    this.editMode = false;
    this.orderNo = null;
    this.onlineOrderEditMode = false;
    this.customers = [];
    this.options = [];
    this.locationData = null;

    setTimeout(() => this.barcodeInput?.nativeElement?.focus(), 0);
  }

  // processSaleFIFO(saleDetails: any[]): any[] {
  //   const results = [];

  //   for (const saleItem of saleDetails) {
  //     let remainingQty = saleItem.saleQuantity;
  //     const usedBatches = [];

  //     let batchDetails = saleItem.batchDetails;
  //     if (batchDetails && !Array.isArray(batchDetails)) {
  //       batchDetails = [batchDetails];
  //     }

  //     const sortedBatches = [...(batchDetails || [])].sort(
  //       (a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  //     );

  //     for (const batch of sortedBatches) {
  //       if (remainingQty <= 0) break;

  //       const availableQty = batch.totalInventory;
  //       const deductQty = Math.min(remainingQty, availableQty);

  //       if (deductQty > 0) {
  //         const batchDetail = {
  //           inventoryNo: batch.inventoryNo,
  //           directAdd: batch.directAdd,
  //           unitPrice: batch.unitPrice,
  //           discount: batch.discount,
  //           salePrice: saleItem.salePrice,
  //           unitPriceAfterDiliveryCharges: batch.unitPriceAfterDiliveryCharges,
  //           // totalPrice: batch.unitPriceAfterDiliveryCharges * deductQty,
  //           totalPrice: (saleItem.salePrice * deductQty),
  //           totalInventory: batch.totalInventory,
  //           allquantity: saleItem.allquantity,
  //           deductedQuantity: deductQty,
  //           batchNumber: batch.batchNumber
  //         };

  //         usedBatches.push(batchDetail);
  //         remainingQty -= deductQty;
  //       }
  //     }

  //     if (usedBatches.length > 0) {
  //       results.push({
  //         ...saleItem,
  //         batchDetails: usedBatches,
  //         batchNumber: usedBatches[0].batchNumber
  //       });
  //     }
  //   }

  //   return results;
  // }
processSaleFIFO(saleDetails: any[]): any[] {
  const results = [];

  for (const saleItem of saleDetails) {
    let remainingQty = saleItem.saleQuantity;
    const usedBatches = [];
    let batches = saleItem.batchDetails;
    if (batches && !Array.isArray(batches)) batches = [batches];

    if (batches && batches.length > 0) {
      const sortedBatches = [...batches].sort(
        (a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      for (const batch of sortedBatches) {
        if (remainingQty <= 0) break;
        const availableQty = batch.totalInventory || 0;
        const deductQty = Math.min(remainingQty, availableQty);

        if (deductQty > 0) {
          usedBatches.push({
            ...batch,
            deductedQuantity: deductQty,
            totalPrice: (saleItem.salePrice * deductQty),
            batchNumber: batch.batchNumber
          });
          remainingQty -= deductQty;
        }
      }
    }

    // MAIN FIX: Agar batch mil jaye toh wo dalo, warna original item lazmi dalo (miss nahi hoga)
    if (usedBatches.length > 0) {
      if (remainingQty > 0) {
        usedBatches[usedBatches.length - 1].deductedQuantity += remainingQty;
      }
      results.push({ ...saleItem, batchDetails: usedBatches, batchNumber: usedBatches[0].batchNumber });
    } else {
      results.push({ ...saleItem }); // Is line se product delete nahi hogi
    }
  }
  return results;
}

async onBarcodeScanned(): Promise<void> {
  const ctrl = this.productForm.get('barcode');
  const barcode = (ctrl?.value || '').trim();

  if (!barcode) return;

  try {
    const results = await this.indexedDBService.searchByBarcode(barcode);
    const exactMatches = results?.filter((item: any) => 
      (item.barcode === barcode) || (item.productRef?.barcode === barcode)
    );

    if (exactMatches && exactMatches.length > 0) {
      const groupedMatches = this.groupStocksByProduct(exactMatches);
      const exactMatch = groupedMatches[0];

      // --- Zaroori Check: Agar stock zero hai ya batch nahi mila ---
      if (exactMatch.totalInventory <= 0 || !exactMatch.batchDetails || exactMatch.batchDetails.length === 0) {
        this.playErrorSound(); 
        alert(`STOCK ALERT: "${exactMatch.productRef?.name || exactMatch.productName}" ka stock system mein khatam hai!`);
        ctrl?.setValue('', { emitEvent: false });
        return; 
      }

      this.playBeepSound(); 
      this.onProductSelect(exactMatch);
      ctrl?.setValue('', { emitEvent: false });

    } else {
      this.playErrorSound(); 
      alert('Stock Not Found For Barcode: ' + barcode);
      ctrl?.setValue('', { emitEvent: false });
    }
  } catch (err) {
    this.playErrorSound();
    ctrl?.setValue('', { emitEvent: false });
  }
}





  private playBeepSound(): void {
    try {
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'square';
      gainNode.gain.value = 0.1;

      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + 0.1);
    } catch (e) {
    }
  }
private playErrorSound(): void {
  try {
    if (!this.audioContext) this.audioContext = new AudioContext();
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.frequency.value = 150; // Low frequency for error
    osc.type = 'sawtooth';
    gain.gain.value = 0.1;
    osc.start();
    osc.stop(this.audioContext.currentTime + 0.3);
  } catch (e) {}
}



// async fetchLatestStockFromServer(): Promise<void> {
//   try {
//     const response: any = await this.genericService.getAllWithQuery(apiType.inventory, {}).toPromise();

//     if (response && (response.data || Array.isArray(response))) {
//       const serverStock = response.data || response;

//       await this.indexedDBService.clearAllStocks();
//       await this.indexedDBService.addBulkStocks(serverStock);

//       console.log('Stock Synced: Har user ka apna data IndexedDB mein save ho gaya');
//       this.options = []; 
//     }
//   } catch (error) {
//     console.error('Error fetching stock from server:', error);
//   }
// }



// Ye naya method hai jo sirf button dabane par chalega
async forceFullInventorySync() {
  this.showLoader = true;
  
  try {
    localStorage.removeItem('last_stock_sync'); 

    // 1. IndexedDB clear karein
    await this.indexedDBService.clearAllStocks(); 

    // 2. Server se data layein
    const response = await this.fetchLatestStockFromServer(); 
    
    // AGAR fetch use kar rahe hain to ye check zaroori hai:
    // if (!response.ok) throw new Error("Server ne error diya");

    // Thora sa gap dein taake Loader hide hone ka mauka mile (Optional)
    console.log("Pura stock fresh ho gaya hai!");
    alert("Full Sync Successful: Pura stock fresh ho gaya hai!");

  } catch (err) {
    console.error("Sync Error:", err); // Console mein check karein error kya hai
    alert("Sync fail ho gaya! Wajah: " + err.message);
    
  } finally {
    this.showLoader = false;
  }
}
// async forceFullInventorySync() {
//   this.showLoader = true;
//   try {
//     localStorage.removeItem('last_stock_sync'); 

//     await this.indexedDBService.clearAllStocks(); 

//     await this.fetchLatestStockFromServer(); 
//       alert("Full Sync Successful: Pura stock fresh ho gaya hai!");
//     console.log("Pura stock fresh ho gaya hai!");
//   } catch (err) {
//     alert("Sync fail ho gaya!");

//   } finally {
//     this.showLoader = false;
//   }
// }
async fetchLatestStockFromServer(): Promise<void> {
  try {
    const lastSync = localStorage.getItem('last_stock_sync');
    const query: any = {};
    if (lastSync) {
      query.updatedAt = { $gt: lastSync }; 
    }

    const response: any = await this.genericService.getAllWithQuery(apiType.inventory, query).toPromise();

    if (response && (response.data || Array.isArray(response))) {
      const serverStock = response.data || response;

      if (serverStock.length > 0) {
        await this.indexedDBService.addBulkStocks(serverStock);
        
        const latestDate = serverStock.reduce((max: string, item: any) => 
          item.updatedAt > max ? item.updatedAt : max, lastSync || '1970-01-01T00:00:00.000Z');
        
        localStorage.setItem('last_stock_sync', latestDate);
        console.log(`Incremental Sync: ${serverStock.length} items updated.`);
      }
    }
  } catch (error) {
    console.error('Sync failed:', error);
  }
}

// ............Urdu Invoice Generation...................................











async generateUrduInvoice(): Promise<void> {

  
  // 1. Form Validation Check
  if (this.productForm.invalid || this.productForm.get('grandTotal').value != this.productForm.get('receivedAmount').value) {
    return;
  }

  // 2. Date Formatting (onSubmit wala same logic)
  const dateValue = this.productForm.get('saleDate')?.value;
  if (dateValue && typeof dateValue === 'object' && dateValue.year) {
    const isoDate = this.dateFormatter.convertNgbDateToISOString(dateValue);
    this.productForm.patchValue({ saleDate: isoDate });
  }

  // 3. Calculations & FIFO Processing
  // Note: Urdu invoice ke liye image zaroori nahi, isliye false rakha hai
  this.productForm.patchValue({ withImage: false }); 
  
  const rawSaleDetail = this.productForm.value.saleDetail;
  const processedSaleDetail = this.processSaleFIFO(rawSaleDetail);
  // processedSaleDetail[0].batchDetails[0].batchNumber = 'GALT-BATCH-123'; 
  const saleData = { ...this.productForm.value, saleDetail: processedSaleDetail };
  const saleCalculation: any = this.saleCalculationsService.calculateTotals(saleData);

  // ---------------------------------------------------------
  // 4. DATA SAVING LOGIC (Yeh code server/DB main save karega)
  // ---------------------------------------------------------

  if (this.editMode && this.orderNo && !this.onlineOrderEditMode) {
    // === EDIT CASE ===
    
    // Server se ID confirm karein (agar internet hai)
    if (!this.editSale?._id && navigator.onLine) {
      const getSaleFromServer: any = await this.genericService
        .getAllWithQuery(apiType.sale, { orderNo: this.orderNo })
        .toPromise();
      saleCalculation._id = getSaleFromServer?.[0]?._id;
    } else {
      saleCalculation._id = this.editSale._id;
    }

    // Stock Adjust karein (Purana wapis, naya deduct)
    await this.syncStockForEditedSale(this.editSale, saleCalculation);
    
    // DB main Save karein
    await this.indexedDBService.saveSale(saleCalculation);

  } else {
    // === CREATE (NEW SALE) CASE ===
    
    // Naya Order ID Generate karein
    // const invoiceNo = generateShortInvoice();
    const invoiceNo = await this.generateUniqueOrderNo();
    saleCalculation.orderNo = invoiceNo;

    // DB main Save karein
    await this.indexedDBService.saveSale(saleCalculation);
    
    // Stock Deduct karein
    this.deductStockLocally(saleCalculation);
  }

  // 5. Server Sync (Agar internet hai to foran server par bhej do)
  if (navigator.onLine) {
    // Hum await nahi kar rahe taake UI block na ho, background main sync ho jayega
    this.syncPendingSales();
  }

  // ---------------------------------------------------------
  // 6. URDU DATA MAPPING & NAVIGATION
  // ---------------------------------------------------------

  const saleDetailWithUrdu = processedSaleDetail.map((item: any) => {
    const urduName = item.productRef?.ProductsNameurdu || item.ProductsNameurdu;
    return {
      ...item,
      displayName: urduName ? urduName : item.productName
    };
  });

  // Final Object for View
  const finalForView = { 
    ...saleCalculation, 
    saleDetail: saleDetailWithUrdu,
    // createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')

  };

  // console.log('Saved & Navigating to Urdu Invoice:', finalForView.createdAt);
  
  this.router.navigate(['/sale/urdu-invoice-view'], { 
    state: { invoiceData: finalForView } 
  });
}










// .............................manual SYNIC Pending Sales........................

private async generateUniqueOrderNo(): Promise<string> {
  let isUnique = false;
  let newOrderNo = '';

  while (!isUnique) {
    // 1. Naya random number generate karein
    newOrderNo = generateShortInvoice();

    // 2. Pehle IndexedDB (Local) mein check karein
    const existingLocal = await this.indexedDBService.getSaleByOrderNo(newOrderNo);

    if (!existingLocal) {
      // 3. Agar Local mein unique hai, to ab CHECK karein ke Internet hai ya nahi?
      if (navigator.onLine) {
        try {
          // Server se check karne ke liye API call (Sirf 1 record mangwayen check karne ke liye)
          const serverResponse: any = await this.genericService
            .getAllWithQuery(apiType.sale, { orderNo: newOrderNo })
            .toPromise();

          // Agar serverResponse khali hai (length 0), iska matlab server par bhi unique hai
          if (serverResponse && serverResponse.length === 0) {
            isUnique = true; 
          } else {
            console.warn('Server par duplicate mil gaya! Naya generate kar raha hon...', newOrderNo);
            // Loop dobara chalega aur naya number generate hoga
          }
        } catch (error) {
          // Agar API fail ho jaye (server down wagera), to filhal isay unique maan lein
          console.error('Server check fail ho gaya, local unique par guzara kar rahe hain.');
          isUnique = true;
        }
      } else {
        // Agar internet nahi hai, to sirf Local uniqueness par hi trust karna hoga
        isUnique = true;
      }
    } else {
      console.warn('Local DB mein duplicate mila, retrying...', newOrderNo);
    }
  }

  return newOrderNo;
}



// ............................Search by  description............................
async handleUnifiedSearch(event: any): Promise<void> {
  event.preventDefault(); 

  const ctrl = this.productForm.get('barcode');
  const term = (ctrl?.value || '').trim();

  if (!term) return;

  try {
    // 1. Pehle Barcode search try karein
    let results = await this.indexedDBService.searchByBarcode(term);
    let matches = results?.filter((item: any) => 
      (item.barcode === term) || (item.productRef?.barcode === term)
    );

    // 2. Agar barcode nahi mila, toh Description search try karein
    if (!matches || matches.length === 0) {
      matches = await this.indexedDBService.searchBystockBarCode(term);
    }

    // 3. Agar results mil gaye hain
    if (matches && matches.length > 0) {
      const groupedMatches = this.groupStocksByProduct(matches);
      const exactMatch = groupedMatches[0];

      // Stock Validation
      if (exactMatch.totalInventory <= 0 || !exactMatch.batchDetails || exactMatch.batchDetails.length === 0) {
        this.playErrorSound(); 
        alert(`STOCK ALERT: "${exactMatch.productRef?.name || exactMatch.productName}" ka stock khatam hai!`);
      } else {
        this.playBeepSound(); 
        this.onProductSelect(exactMatch);
      }
    } else {
      this.playErrorSound(); 
      alert('Product not found for: ' + term);
    }
  } catch (err) {
    this.playErrorSound();
    console.error("Search Error:", err);
  } finally {
    ctrl?.setValue('', { emitEvent: false });
  }
}





















// .................................online order edit ke liye barcode se data patch karna................................
async patchDataByBarcodes(draftItems: any[]) {
  this.showLoader = true;

  for (const item of draftItems) {
    const barcode = item.barcode;
    const results = await this.indexedDBService.searchByBarcode(barcode);

    // 1. Exact Match Filter (Taake galat product na aaye)
    const exactMatch = results?.find(res => (res.barcode === barcode) || (res.productRef?.barcode === barcode));

    // 2. Stock aur Product check
    if (exactMatch && exactMatch.totalInventory > 0) {
      // Real scan ki tarah onProductSelect use karein
      this.onProductSelect(exactMatch);

      // Quantity set karein (onProductSelect index 0 par add karta hai)
      const saleDetailArray = this.productForm.get('saleDetail') as FormArray;
      if (saleDetailArray.length > 0) {
        saleDetailArray.at(0).get('saleQuantity').setValue(item.quantity || 1);
      }
    } else {
      // 3. Agar stock nahi hai ya product nahi mili to Alert
      this.playErrorSound();
      alert(`STOCK ALERT: Barcode [${barcode}] ka stock nahi mila ya khatam hai!`);
      // Alert loop ko rok dega, OK dabane par agla item check hoga
    }
  }

  this.calculateTotals();
  this.showLoader = false;
}






// Har product line ke "batchDetails" ko hamesha array ki tarah return karta hai
// (kabhi single object bhi ho sakta hai, is liye *ngFor crash na ho)
getBatchList(product: AbstractControl): any[] {
  const batches = product.get('batchDetails')?.value;
  if (!batches) return [];
  return Array.isArray(batches) ? batches : [batches];
}

// Naya function
getBaqi(userCash: any) {
  let bill = this.productForm.get('grandTotal').value || 0;
  return userCash - bill;
}

// "Paisy Likhen" mein jo cash customer ne diya wo type ho, us se "Amount Received"
// khud bhar deta hai — lekin bill amount se zyada kabhi nahi (Baqi/change kabhi save nahi hota,
// sirf is field ke through screen par dikhta hai).
onPaisyLikhenChange(cashGiven: any): void {
  const bill = this.productForm.get('grandTotal').value || 0;
  const cash = Number(cashGiven) || 0;
  this.productForm.get('receivedAmount').setValue(Math.min(cash, bill));
}

}