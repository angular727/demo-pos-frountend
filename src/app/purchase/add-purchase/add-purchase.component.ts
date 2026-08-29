import { ChangeDetectorRef, Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { PAKINGTYPE } from 'src/app/shared/constant/packingType';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { LOCATIONS } from 'src/app/shared/constant/stock-locations';
import { locationQuantityValidator } from './add-purchase.validator';
import { transformDateToNgbStruct } from 'src/app/services/utilities/dateParse/ngbdateFormat';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import * as moment from 'moment';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserService } from 'src/app/services/users/user.service';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD-MMM-YYYY',
  },
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY'
  },
}

@Component({
  selector: 'app-add-purchase',
  templateUrl: './add-purchase.component.html',
  styleUrls: ['./add-purchase.component.scss'],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }
  ]
})
export class AddPurchaseComponent implements OnInit, AfterViewInit, OnDestroy {
  stockForm: FormGroup;
  options: any = [];
  editMode: boolean = false;
  suppliers: any = []
  pdf: any;
  units: any = []
  productImages: any = []
  paymentAccounts: any = [];
  purchaseRef: any = ''
  updateId: any

  loadingProducts: boolean = false
  scannerActive: boolean = false;
  
  previousePrice: any = {};
  invoice: any
  idDta: any
  availableLocations = LOCATIONS;
  packingType = PAKINGTYPE;
  updateLedger = false;
  isSubmitting = false
  dateFormatter: any = new DateFormat()
  allUsers: any = [];
  // Flag to prevent circular updates
  private isCalculating = false;

  // ViewChild references for ng-select components and barcode input
  @ViewChild('productNameSelect') productNameSelect: NgSelectComponent;
  @ViewChild('productIdSelect') productIdSelect: NgSelectComponent;
  @ViewChild('barcodeInput') barcodeInput: ElementRef<HTMLInputElement>;

  // Subject for component destruction
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder, 
    private genericService: GenericService, 
    private cd: ChangeDetectorRef,
    private router: Router, 
    private popupService: PopupService, 
    private route: ActivatedRoute,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.stockForm = this.fb.group({
      itemDetails: this.fb.array([]),
      invoiceNo: ['', [Validators.required]],
      supplierRef: ['', [Validators.required]],
      walkingCustomer: [false],
      paymentMethod: ['', [Validators.required]],
      deliveryChargesIncluded: [false],
      deliveryCharges: [''],
      paymentMadeBy: [''],
      subTotal: [''],
      totalDiscount: [''],
      totalAfterDiscount: [''],
      paidAmount: [''],
      remainingAmount: [0],
      balanceSummary: [''],
      outstandingBalance: [''],
      totalPayable: [''],
      extraDiscount: [''],
      purchaseDate: [new Date(), Validators.required],
      updateLedger: [false],
      barcode: [''],
      variation: [''],
      user: ['', Validators.required]
    });

    this.route.params.subscribe(params => {
      const id = params['id'];
      this.purchaseRef = id;
      if (this.purchaseRef) {
        this.editMode = true
      }
      this.onPatchValues()
    })

    this.initializeFormArray();
    this.setupBarcodeListener();
    this.loadSystemUsers();
  }

  ngAfterViewInit(): void {
    // Focus on barcode input after view initialization
    setTimeout(() => {
      if (this.barcodeInput && !this.editMode) {
        this.barcodeInput.nativeElement.focus();
        this.scannerActive = true;
      }
    }, 100);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupBarcodeListener(): void {
    // Listen for barcode changes with debounce
    this.stockForm.get('barcode')?.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(value => {
        // Auto-trigger scan if barcode looks complete (typically 8-13 digits)
        if (value && value.length >= 8) {
          this.onBarcodeScanned();
        }
      });
  }

  onBarcodeScanned(): void {
    const ctrl = this.stockForm.get('barcode');
    const barcode = (ctrl?.value || '').trim();

    if (!barcode) return;

    // Show scanning indicator
    this.scannerActive = true;
    this.loadingProducts = true;

    // Search by barcode or productId
    const query = { 
      barcode: barcode,
      // $or: [
      //   { barcode: barcode },
      //   { productId: barcode }
      // ]
    };

    this.genericService.getAllWithQueryForAdmin(apiType.product, query)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (results) => {
          this.loadingProducts = false;
          
          if (results && results.length > 0) {
            const selectedProduct = results[0];
            if (selectedProduct.status === 'inactive') {
  alert('Product Inactive hai!');
  ctrl?.setValue('');
  return;
}
            
            // Check if product is already added
            const exists = this.itemDetails.controls.some(
              (control: FormGroup) => control.get('productRef')?.value?._id === selectedProduct._id
            );

            if (!exists) {
              // Use the same flow as manual selection
              this.onProductSearchSelect(selectedProduct);
              
              // Success feedback
              this.popupService.openModal(TriggerNames.success, {
                message: `Product "${selectedProduct.name}" added successfully`
              });
            } else {
              // Product already exists - find and highlight it
              const existingIndex = this.itemDetails.controls.findIndex(
                (control: FormGroup) => control.get('productRef')?.value?._id === selectedProduct._id
              );
              
              if (existingIndex >= 0) {
                // Update quantity of existing product
                const existingControl = this.itemDetails.at(existingIndex);
                const currentQty = existingControl.get('packQuantity')?.value || 0;
                existingControl.get('packQuantity')?.setValue(currentQty + 1);
                
                this.popupService.openModal(TriggerNames.success, {
                  message: `Quantity updated for "${selectedProduct.name}"`
                });
              }
            }

            // Clear barcode field for next scan
            ctrl?.setValue('', { emitEvent: false });
            
            // Re-focus barcode input
            if (this.barcodeInput) {
              this.barcodeInput.nativeElement.focus();
            }
          } else {
            // Product not found
            this.popupService.openModal(TriggerNames.error, {
              message: `No product found for barcode: ${barcode}`
            });
            ctrl?.setValue('', { emitEvent: false });
            
            // Re-focus for retry
            if (this.barcodeInput) {
              this.barcodeInput.nativeElement.focus();
            }
          }
        },
        error: (error) => {
          this.loadingProducts = false;
          console.error('Error searching barcode:', error);
          this.popupService.openModal(TriggerNames.error, {
            message: 'Error searching for product by barcode.'
          });
          ctrl?.setValue('', { emitEvent: false });
          
          // Re-focus for retry
          if (this.barcodeInput) {
            this.barcodeInput.nativeElement.focus();
          }
        }
      });
  }

  clearBarcode(): void {
    this.stockForm.get('barcode')?.setValue('', { emitEvent: false });
    if (this.barcodeInput) {
      this.barcodeInput.nativeElement.focus();
    }
  }

  onPatchValues() {
    if (this.editMode) {
      this.genericService.getSingle(apiType.purchase, this.purchaseRef).subscribe((data: any) => {
        const saleData = data;
        if (this.stockForm && saleData) {
          this.stockForm.patchValue({
            user: saleData.user,
            supplierRef: saleData.supplierRef,
            invoiceNo: saleData.invoiceNo,
            variation: saleData.variation,
            paymentMethod: saleData.paymentMethod,
            paymentMadeBy: saleData.paymentMadeBy,
            subTotal: saleData.subTotal,
            totalDiscount: saleData.totalDiscount,
            totalAfterDiscount: saleData.totalAfterDiscount,
            paidAmount: saleData.paidAmount,
            remainingAmount: saleData.remainingAmount,
            extraDiscount: saleData.extraDiscount,
            purchaseDate: saleData.purchaseDate,
          });

          // Clear existing products and patch the new ones
          const productsArray = this.itemDetails
          productsArray.clear();
          saleData.itemDetails.forEach((product, i) => {
            const productGroup = this.createStock();
            productGroup.patchValue(product);
            productsArray.push(productGroup);
            this.setupValueChangesSubscription(productGroup);
          });
          this.getDynamicFields();
          console.log("stock form is ", this.stockForm)
          this.cd.detectChanges();
        }
      })
    } else {
      this.getDynamicFields();
    }
  }

  getDynamicFields() {
    //get payment Methods
    this.genericService.getAll(apiType.paymentAccount)
      .subscribe({
        next: (data) => {
          const allPayments = data;
          if (this.editMode) {
            this.paymentAccounts = allPayments.filter(paymentAccount => paymentAccount._id == this.stockForm.get('paymentMethod').value._id)
            this.stockForm.get('paymentMethod').setValue(this.paymentAccounts[0])
          } else {
            this.paymentAccounts = allPayments;
          }
        }
      })
  }

  onSupplierSearch(search) {
    let query: any = {};
    let searchTerm = search.term;
    if (searchTerm.trim() !== '') {
      query.name = searchTerm;
      this.genericService.getAllWithQueryForAdmin(apiType.supplier, query)
        .subscribe(
          results => {
            this.suppliers = results;
          },
          error => {
            console.error('Error:', error);
          }
        );
    } else {
      this.suppliers = [];
    }
  }

  onSupplierSelect(event) {
    if (event._id) {
      this.genericService.getAllWithQueryForAdmin(apiType.transactionSummary,
        { entityType: 'Supplier', entityId: event._id })
        .subscribe({
          next: (summary: any) => {
            if (summary?.success) {
              this.stockForm.get('balanceSummary').setValue(summary.data)
              this.stockForm.get('outstandingBalance').setValue(summary.data.balance)
              console.log("this.stockForm ", this.stockForm)
            }
          }
        })
    }
  }

  initializeFormArray(): void {
    const formArray = this.itemDetails

    // Subscribe to form-level value changes once
    if (!this.stockForm.get('extraDiscount').valueChanges['_isScalar']) {
        this.stockForm.get('extraDiscount').valueChanges
          .pipe(takeUntil(this.destroy$))
          .subscribe(value => {
            this.calculateTotals();
        });
    }

    if (!this.stockForm.get('paidAmount').valueChanges['_isScalar']) {
        this.stockForm.get('paidAmount').valueChanges
          .pipe(takeUntil(this.destroy$))
          .subscribe(value => {
            this.calculateTotals();
        });
    }

    if (!this.stockForm.get('deliveryCharges').valueChanges['_isScalar']) {
        this.stockForm.get('deliveryCharges').valueChanges
          .pipe(takeUntil(this.destroy$))
          .subscribe(value => {
            this.calculateTotals();
        });
    }
  }

  setupValueChangesSubscription(control: AbstractControl): void {
    if (control instanceof FormGroup) {
      const packQuantityControl = control.get('packQuantity');
      const unitsPerpackControl = control.get('unitPerpack');
      const unitPriceControl = control.get('unitPrice');
      const extraUnitControl = control.get('extraUnit');
      const discountControl = control.get('discount');
      const totalPriceControl = control.get('totalPrice');

      const controlsToSubscribe = [packQuantityControl, unitsPerpackControl, unitPriceControl, discountControl, extraUnitControl];

      controlsToSubscribe.forEach(ctrl => {
        if (ctrl) {
          if (!ctrl['_valueChangesSubscription']) {
            ctrl['_valueChangesSubscription'] = ctrl.valueChanges
              .pipe(takeUntil(this.destroy$))
              .subscribe(() => this.calculateTotalPrice(control));
          }
        }
      });

      // Separate subscription for totalPrice to calculate unitPrice in reverse
      if (totalPriceControl && !totalPriceControl['_totalPriceSubscription']) {
        totalPriceControl['_totalPriceSubscription'] = totalPriceControl.valueChanges
          .pipe(
            takeUntil(this.destroy$),
            debounceTime(200) // Add debounce to avoid too frequent updates
          )
          .subscribe((value) => this.calculateUnitPriceFromTotal(control, value));
      }
    }
  }

  calculateTotalPrice(formGroup: FormGroup): void {
    // Prevent circular updates
    if (this.isCalculating) return;
    
    this.isCalculating = true;

    const packQuantity = formGroup.get('packQuantity').value || 0;
    const unitPerpack = formGroup.get('unitPerpack').value || 0;
    const unitPrice = formGroup.get('unitPrice').value || 0;
    const extraUnit = formGroup.get('extraUnit').value || 0;
    const discount = formGroup.get('discount').value || 0;

    formGroup.get('totalUnits').setValue((packQuantity * unitPerpack) + extraUnit, { emitEvent: false });

    const totalUnits = formGroup.get('totalUnits').value || 0;
    const unitPriceWithDiscount = unitPrice * (1 - discount / 100);

    if (formGroup.get('unitPriceAfterDisc')) {
      formGroup.get('unitPriceAfterDisc').setValue(
        parseFloat(unitPriceWithDiscount.toFixed(2)),
        { emitEvent: false }
      );
    }
    
    let totalPrice = 0;
    if (totalUnits) {
      totalPrice = totalUnits * unitPrice * (1 - discount / 100);
    }

    totalPrice = parseFloat(totalPrice.toFixed(2));

    if (formGroup.get('totalPrice')) {
      formGroup.get('totalPrice').setValue(totalPrice, { emitEvent: false });
    }
    
    this.isCalculating = false;
    this.calculateTotals()
  }

  /**
   * Calculate unit price based on total price entered by user
   * Formula: unitPrice = totalPrice / (totalUnits * (1 - discount/100))
   */
  calculateUnitPriceFromTotal(formGroup: FormGroup, totalPrice: any): void {
    // Prevent circular updates
    if (this.isCalculating) return;
    
    this.isCalculating = true;

    const totalPriceValue = parseFloat(totalPrice) || 0;
    
    // if (totalPriceValue === 0) {
    //   this.isCalculating = false;
    //   return;
    // }

    const packQuantity = formGroup.get('packQuantity').value || 0;
    const unitPerpack = formGroup.get('unitPerpack').value || 0;
    const extraUnit = formGroup.get('extraUnit').value || 0;
    const discount = formGroup.get('discount').value || 0;
    
    const totalUnits = (packQuantity * unitPerpack) + extraUnit;
    
    if (totalUnits <= 0) {
      this.isCalculating = false;
      return;
    }

    // Reverse calculation: unitPrice = totalPrice / (totalUnits * (1 - discount/100))
    const discountMultiplier = (1 - discount / 100);
    
    if (discountMultiplier <= 0) {
      this.isCalculating = false;
      return;
    }

    const calculatedUnitPrice = totalPriceValue / (totalUnits * discountMultiplier);
    const roundedUnitPrice = parseFloat(calculatedUnitPrice.toFixed(2));

    // Update unit price without triggering its own valueChanges
    formGroup.get('unitPrice')?.setValue(roundedUnitPrice, { emitEvent: false });

    // Update unit price after discount
    const unitPriceWithDiscount = roundedUnitPrice * discountMultiplier;
    formGroup.get('unitPriceAfterDisc')?.setValue(
      parseFloat(unitPriceWithDiscount.toFixed(2)),
      { emitEvent: false }
    );

    // Update total units
    formGroup.get('totalUnits')?.setValue(totalUnits, { emitEvent: false });

    this.isCalculating = false;
    this.calculateTotals();
  }

  calculateTotals(): void {
    const formArray = this.itemDetails;
    let subTotal = 0;
    let totalDiscount = 0;
    let eachProcutCharges = 0;
    const deliveryCharges = this.stockForm.get('deliveryCharges').value || 0;

    if (this.itemDetails.length > 0) {
      eachProcutCharges = deliveryCharges / this.itemDetails.length;
    } else {
      eachProcutCharges = 0;
    }

    formArray.controls.forEach(control => {
      const unitPrice = control.get('unitPrice').value || 0;
      const totalUnits = control.get('totalUnits').value || 0;
      const saleDiscount = control.get('discount').value || 0;
      const unitPriceAfterDiscount = control.get('unitPriceAfterDisc').value || 0

      const unitPriceAfterDiliveryCharges = (totalUnits > 0 ? (eachProcutCharges / totalUnits) : 0) + unitPriceAfterDiscount;
      control.get('unitPriceAfterDiliveryCharges').setValue(unitPriceAfterDiliveryCharges, { emitEvent: false });

      subTotal += unitPrice * totalUnits;
      totalDiscount += (unitPrice * totalUnits * saleDiscount) / 100;
    });

    let totalAfterDiscount = subTotal - totalDiscount;

    this.stockForm.get('subTotal').setValue(subTotal, { emitEvent: false });
    this.stockForm.get('totalDiscount').setValue(totalDiscount, { emitEvent: false });
    this.stockForm.get('totalAfterDiscount').setValue(totalAfterDiscount, { emitEvent: false });

    this.calculateGrandTotal()
  }

  calculateGrandTotal(): void {
    const extraDiscount = this.stockForm.get('extraDiscount').value || 0;
    const subTotal = this.stockForm.get('subTotal').value || 0;
    const totalDiscount = this.stockForm.get('totalDiscount').value || 0;
    const paidAmount = this.stockForm.get('paidAmount').value || 0;
    const deliveryCharges = this.stockForm.get('deliveryCharges').value || 0;

    const grandTotal = (subTotal - (totalDiscount + extraDiscount)) + deliveryCharges;

    this.stockForm.get('totalAfterDiscount').setValue(grandTotal, { emitEvent: false })
    this.stockForm.get('remainingAmount').setValue(grandTotal - paidAmount, { emitEvent: false });
    
    if (this.stockForm.get('balanceSummary').value) {
      this.stockForm.get('totalPayable').setValue(this.stockForm.get('balanceSummary').value.totalDebit +
        this.stockForm.get('remainingAmount').value, { emitEvent: false });
    }
  }

  get itemDetails(): FormArray {
    return this.stockForm.get('itemDetails') as FormArray;
  }

  createStock(): FormGroup {
    return this.fb.group({
      _id: [''],
      packQuantity: [1],
      wholeSalePrice: [''],
      packType: [''],
      productRef: ['', [Validators.required]],
      productName: [''],
      ProductsNameurdu: [''],
      productId: [''],
      typeQuantity: [''],
      batchNumber: [''],
      unitPriceAfterDisc: [''],
      unitPerpack: [1, [Validators.required, Validators.min(0)]],
      unitPriceAfterDiliveryCharges: [''],
      unitPrice: ['', [Validators.required]],
      pricePerBox: [''],
      extraUnit: [''],
      totalPrice: [0, [Validators.required, Validators.min(0)]], // Enable totalPrice for editing
      supplier: [''],
      discount: [0],
      salePrice: ['', [Validators.required] ],
      totalUnits: [{ value: 0, disabled: true }],
      expiryDate: [''],
      unit: [''],
      returnQuantity: [''],
      description: [''],
      previousePrice: [''],
      saleDiscount: [''],
      barcode: [''],
      stockBarCode: [''],
    });
  }

  removeProduct(index: number): void {
    const formGroup = this.itemDetails.at(index);
    if (formGroup instanceof FormGroup) {
        const controlsToUnsubscribe = [
            formGroup.get('packQuantity'),
            formGroup.get('unitPerpack'),
            formGroup.get('unitPrice'),
            formGroup.get('extraUnit'),
            formGroup.get('discount'),
            formGroup.get('totalPrice')
        ];
        controlsToUnsubscribe.forEach(ctrl => {
            if (ctrl && ctrl['_valueChangesSubscription']) {
                ctrl['_valueChangesSubscription'].unsubscribe();
                delete ctrl['_valueChangesSubscription'];
            }
            if (ctrl && ctrl['_totalPriceSubscription']) {
                ctrl['_totalPriceSubscription'].unsubscribe();
                delete ctrl['_totalPriceSubscription'];
            }
        });
    }
    this.itemDetails.removeAt(index);
    this.calculateTotals();
  }

  onSearch(search: any, productId?): void {
    this.loadingProducts = true
    let query: any = {};
    let searchTerm = search.term;
    if (searchTerm.trim() !== '') {
      if (productId) {
        query.productId = searchTerm;
      } else {
        query.name = searchTerm;
      }

      this.genericService.getAllWithQueryForAdmin(apiType.product, query)
        .subscribe(
          results => {
            // this.options = results;
            this.options = results.filter((p: any) => p.status !== 'inactive');
            this.loadingProducts = false
          },
          error => {
            console.error('Error:', error);
            this.loadingProducts = false
          }
        );
    } else {
      this.options = [];
    }
  }

  onBtnClick(): void {
    const submitObject = { ...this.stockForm.getRawValue() };
    
    // Remove barcode field from submission
    delete submitObject.barcode;
    
    submitObject.purchaseDate = moment(submitObject.purchaseDate)
      .utcOffset(0, true)
      .startOf('day')
      .toISOString();
    submitObject.itemDetails.forEach(element => {
      element.user = this.stockForm.get('user').value; 
      element.expiryDate = moment(element.expiryDate)
        .utcOffset(0, true)
        .startOf('day')
        .toISOString();
    });

    console.log("submitObject onclcbtnik is ", submitObject)
      // return
    if (this.stockForm.valid) {
      this.isSubmitting = true;
      this.genericService.create(apiType.purchase, submitObject)
        .subscribe(
          (results: any) => {
            this.isSubmitting = false;
            if (results.success) {
              const invoice = results.data._id
              this.openInvoice(invoice)
              this.resetForm();
              this.router.navigate(['purchase/purchase-list']);
            }
          },
          error => {
            this.isSubmitting = false;
            this.popupService.openModal(TriggerNames.error, "Error occurred while saving purchase")
          }
        );
    } else {
      this.stockForm.markAllAsTouched();
      alert('Please fill all required fields.');
    }
  }

  onImageUpload(imageURLs: any, index): void {
    const formArray = this.itemDetails;
    const stockFormGroup = formArray.at(index) as FormGroup;
    if (stockFormGroup) {
      stockFormGroup.patchValue({
        images: imageURLs,
      });
    }
  }

  Update(): void {
    const submitObject = { ...this.stockForm.getRawValue() };
    
    // Remove barcode field from submission
    delete submitObject.barcode;
    
    submitObject.purchaseDate = moment(submitObject.purchaseDate)
      .utcOffset(0, true)
      .startOf('day')
      .toISOString();
    submitObject.itemDetails.forEach(element => {
     element.user = this.stockForm.get('user').value;
      element.expiryDate = moment(element.expiryDate)
        .utcOffset(0, true)
        .startOf('day')
        .toISOString();
    });
    console.log("submitObject is ", submitObject)

    if (this.stockForm.valid) {
      this.isSubmitting = true;
      this.genericService.updateById(apiType.purchase, submitObject, this.purchaseRef)
        .subscribe(
          (results: any) => {
            this.openInvoice(this.purchaseRef);
            this.resetForm();
            this.router.navigate(['purchase/purchase-list']);
            this.isSubmitting = false;
          },
          (error: any) => {
            console.error('Error:', error);
            this.isSubmitting = false;
          }
        );
    } else {
      this.stockForm.markAllAsTouched();
      alert('Please fill all required fields.');
    }
  }

  openInvoice(purchaseInvoice: any) {
    this.generateInvoice(purchaseInvoice);
  }

  generateInvoice(invoice: any) {
    this.genericService.getPdfInvoice(apiType.purchase, invoice).subscribe((data: any) => {
      var blob = new Blob([data], { type: 'application/pdf' });
      this.pdf = URL.createObjectURL(blob);
      let win: any = window.open(this.pdf, '', 'height=650,width=840');

      var popupTick = setInterval(() => {
        if (win.closed) {
          clearInterval(popupTick);
        }
      }, 500);
    });
  }

  openModal() {
    const options = { triggerName: TriggerNames.addSupplier, message: "Add Supplier" }
    this.popupService.openModal(options.triggerName, options)
      .subscribe({
        next: (res) => {
          console.log("res is", res)
        }
      })
  }

  resetForm(): void {
    this.itemDetails.controls.forEach((fg: FormGroup) => {
        const controlsToUnsubscribe = [
            fg.get('packQuantity'),
            fg.get('unitPerpack'),
            fg.get('unitPrice'),
            fg.get('extraUnit'),
            fg.get('discount'),
            fg.get('totalPrice')
        ];
        controlsToUnsubscribe.forEach(ctrl => {
            if (ctrl && ctrl['_valueChangesSubscription']) {
                ctrl['_valueChangesSubscription'].unsubscribe();
                delete ctrl['_valueChangesSubscription'];
            }
            if (ctrl && ctrl['_totalPriceSubscription']) {
                ctrl['_totalPriceSubscription'].unsubscribe();
                delete ctrl['_totalPriceSubscription'];
            }
        });
    });
    
    this.itemDetails.clear();
    this.stockForm.reset();

    this.stockForm.patchValue({
      purchaseDate: new Date(),
      walkingCustomer: false,
      deliveryChargesIncluded: false,
      remainingAmount: 0,
      updateLedger: false,
      paidAmount: 0,
      extraDiscount: 0,
      deliveryCharges: 0,
      barcode: ''
    });

    this.suppliers = [];
    this.options = [];
    this.previousePrice = {};
    this.scannerActive = false;

    this.stockForm.markAsPristine();
    this.stockForm.markAsUntouched();

    if (this.productNameSelect) {
        this.productNameSelect.clearModel();
    }
    if (this.productIdSelect) {
        this.productIdSelect.clearModel();
    }
    
    // Refocus on barcode input
    setTimeout(() => {
      if (this.barcodeInput && !this.editMode) {
        this.barcodeInput.nativeElement.focus();
        this.scannerActive = true;
      }
    }, 100);
  }

  findpreviousePrice(product: any, index: number) {
    console.log("findpreviousePrice called with product:", product.name, "at index:", index);

    const supplierRef = this.stockForm.get('supplierRef')?.value?._id;
    if (!supplierRef) {
      console.log("No supplierRef found, exiting");
      return;
    }

    const formArray = this.stockForm.get('itemDetails') as FormArray;
    const stockFormGroup = formArray.at(index) as FormGroup;

    if (!stockFormGroup) {
      console.error("No FormGroup found at index:", index);
      return;
    }

    const currentProductName = stockFormGroup.get('productRef')?.value?.name;
    if (!currentProductName) {
        stockFormGroup.patchValue({ productName: product.name ,ProductsNameurdu: product?.ProductsNameurdu });
    }

    this.genericService.getAllWithQueryForAdmin(apiType.purchase, { supplierRef }).subscribe({
      next: (data: any) => {
        const sortedPurchases = data.sort((a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        for (const purchase of sortedPurchases) {
          console.log("Checking purchase:", purchase);
          for (const itemDetails of purchase.itemDetails) {
            if (itemDetails.productRef.name === product.name) {
              console.log("Matching purchaseDetail found:", itemDetails);
              console.log("Setting previousePrice to:", itemDetails.unitPrice);

              stockFormGroup.patchValue({
                unitPrice: itemDetails.unitPrice,
                salePrice: itemDetails.salePrice,      
                saleDiscount: itemDetails.saleDiscount
              });

              this.cd.detectChanges();
              console.log("Updated stockFormGroup:", stockFormGroup.value);
              return;
            }
          }
        }
        console.log("No matching purchaseDetail found for product:", product.name);
        stockFormGroup.patchValue({ previousePrice: null });
        this.cd.detectChanges();
      },
      error: (error: any) => {
        console.error("Error fetching purchases:", error);
        stockFormGroup.patchValue({ previousePrice: null });
        this.cd.detectChanges();
      }
    });
  }

  onProductSearchSelect(selectedProduct: any): void {
    if (selectedProduct && selectedProduct._id) {
      const exists = this.itemDetails.controls.some(
        (control: FormGroup) => control.get('productRef')?.value?._id === selectedProduct._id
      );

      if (!exists) {
        const newProductFormGroup = this.createStock();
        newProductFormGroup.patchValue({
          productRef: selectedProduct,
          productName: selectedProduct.name,
          ProductsNameurdu: selectedProduct.ProductsNameurdu,
          productId: selectedProduct.productId,
          packType: selectedProduct.packType || '',
          unitPerpack: selectedProduct.unitPerpack || 1,
          unit: selectedProduct.unit || '',
          packQuantity: 1,
          salePrice: selectedProduct.salePrice || '',
          wholeSalePrice: selectedProduct.wholeSalePrice || '',
          saleDiscount: selectedProduct.saleDiscount || 0,
          stockBarCode: selectedProduct.stockBarCode || '',
        });

        this.itemDetails.push(newProductFormGroup);
        const newIndex = this.itemDetails.length - 1;
        this.setupValueChangesSubscription(this.itemDetails.at(newIndex));
        this.findpreviousePrice(selectedProduct, newIndex);
        this.calculateTotals();

      } else {
        alert('This product is already added!');
      }

      // Clear search selections after adding
      if (this.productNameSelect) {
        this.productNameSelect.clearModel();
      }
      if (this.productIdSelect) {
        this.productIdSelect.clearModel();
      }
      
      // Refocus on barcode input for next scan
      setTimeout(() => {
        if (this.barcodeInput) {
          this.barcodeInput.nativeElement.focus();
        }
      }, 100);
    }
  }




loadSystemUsers() {
  // 'users' aapka endpoint name hona chahiye
  this.userService.getUsersAndAdmins('users').subscribe({
    next: (res: any) => {
      // Agar backend se data array mein aa raha hai
      this.allUsers = res; 
      console.log("Sirf 'user' role waale log:", res);
    },
    error: (err) => console.log("Users load karne mein masla:", err)
  });
}

onShopSelect(event: any) {
    console.log("Jo data aya:", event._id ? event._id : event);

    // Agar event poora object hai, to sirf _id nikaalein
    const userId = event._id ? event._id : event; 

    this.stockForm.patchValue({
        user: userId  // <--- Sirf ID patch karein, poora object nahi
    });
}
}