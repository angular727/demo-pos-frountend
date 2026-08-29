import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { PAKINGTYPE } from 'src/app/shared/constant/packingType';
import { LOCATIONS } from 'src/app/shared/constant/stock-locations';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import * as moment from 'moment';
import { locationQuantityValidator } from '../edit-place/add-location.validator';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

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
  selector: 'app-add-inventory',
  templateUrl: './add-inventory.component.html',
  styleUrls: ['./add-inventory.component.scss'],
  encapsulation: ViewEncapsulation.None,  // Add this line

   providers: [
      { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
      { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }
    ]
})
export class AddInventoryComponent implements OnInit {
  inventoryForm: FormGroup;
  isSubmitting = false;
  showSuccessAlert = false;
  options: any[] = [];
  units: any[] = [];
  availableLocations = LOCATIONS;
  packingType = PAKINGTYPE;
  dateFormatter:any = new DateFormat()
  constructor(
    private fb: FormBuilder, 
    private genericService: GenericService,
    public activeModal: NgbActiveModal  // Inject it here
  ) {}

  ngOnInit() {
    this.initForm();
    this.getAllUnits();
    this.setupFormSubscriptions();
  }

  private initForm() {
    this.inventoryForm = this.fb.group({
      productName: [''],
      productRef: ['', [Validators.required]],
      productId: ['', [Validators.required]],
      // batchNumber: ['', [Validators.required]],
      packType: ['', [Validators.required]],
      totalInventory: [0, [Validators.required, Validators.min(0)]],
      unitPerpack: [0, [Validators.required, Validators.min(0)]],
      unitPrice: [0, [Validators.required, Validators.min(1)]],
      totalPrice: [0],
      wholeSalePrice: [''],
      // purchaseDate:[this.dateFormatter.fromISOString(new Date),  Validators.required],
      salePrice: [''],
      expiryDate: [null],
      locations: this.fb.array([], [locationQuantityValidator()]),
      description: [''],
      limit: [''],
      crossSign: [false],
      purchaseReturn: [false],
      discount: [0],
      directAdd: [true],
      extraUnit: [0],
      packQuantity: [0],
      totalUnits: [0],
      subTotal: [0],
      totalDiscount: [0],
      totalAfterDiscount: [0],
      extraDiscount: [0],
      paidAmount: [0],
      remainingAmount: [0],
      totalPayable: [0],
      balanceSummary: [null]
    });
  }

  private setupFormSubscriptions() {
    const controlsToWatch = ['packQuantity', 'extraUnit', 'unitPrice', 'unitPerpack', 'discount'];
    controlsToWatch.forEach(controlName => {
      this.inventoryForm.get(controlName)?.valueChanges.subscribe(() => {
        this.calculateTotals();
      });
    });
  }

  getAllUnits() {
    this.genericService.getAll(apiType.unit).subscribe({
      next: (data) => {
        this.units = data[0]?.units || [];
      },
      error: (error) => {
        console.error('Error fetching units:', error);
        // Handle error appropriately
      }
    });
  }

  onProductSelect(selectedProduct: any): void {
    if (!selectedProduct) return;

    const updates: any = {
      packType: selectedProduct.packType,
      unit: selectedProduct.unit,
      productName:selectedProduct.name,
      productId:selectedProduct.productId
    };

    if (selectedProduct.unitPerpack) {
      updates.unitPerpack = selectedProduct.unitPerpack;
      updates.packQuantity = 1;
    }
    

    this.inventoryForm.patchValue(updates);
  }

  onSearch(search: { term: string }, productId?: boolean): void {
    const searchTerm = search.term.trim();
    if (!searchTerm) {
      this.options = [];
      return;
    }

    const query = productId ? { productId: searchTerm } : { name: searchTerm };

    this.genericService.getAllWithQuery(apiType.product, query).subscribe({
      next: (results) => {
        this.options = results;
      },
      error: (error) => {
        console.error('Error searching products:', error);
        // Handle error appropriately
      }
    });
  }

  onClear() {
    const fieldsToReset = [
      'productRef', 'productName', 'productId', 'unitPerpack',
      'unitPrice', 'totalUnits', 'packType', 'unit', 'extraUnit',
      'discount', 'salePrice', 'totalPrice'
    ];

    const resetValues = fieldsToReset.reduce((acc, field) => {
      acc[field] = '';
      return acc;
    }, {});
      // Clear the locations array if needed
      const locationsArray = this.getLocationsArray();
      while (locationsArray.length) {
        locationsArray.removeAt(0);
      }
    

    this.inventoryForm.patchValue(resetValues);
  }

  calculateTotals(): void {
    const form = this.inventoryForm;
    const unitPrice = form.get('unitPrice')?.value || 0;
    const totalUnits = form.get('totalUnits')?.value || 0;
    const discount = form.get('discount')?.value || 0;

    const subTotal = unitPrice * totalUnits;
    const totalDiscount = (subTotal * discount) / 100;
    const totalAfterDiscount = subTotal - totalDiscount;

    form.patchValue({
      subTotal,
      totalDiscount,
      totalAfterDiscount
    }, { emitEvent: false });

    this.calculateTotalPrice();
    this.calculateGrandTotal();
  }

  calculateTotalPrice(): void {
    const form = this.inventoryForm;
    const packQuantity = form.get('packQuantity')?.value || 0;
    const unitPerpack = form.get('unitPerpack')?.value || 0;
    const extraUnit = form.get('extraUnit')?.value || 0;
    const unitPrice = form.get('unitPrice')?.value || 0;
    const discount = form.get('discount')?.value || 0;

    const totalUnits = (packQuantity * unitPerpack) + extraUnit;
  
    const totalPrice = totalUnits * unitPrice * (1 - discount / 100);

    form.patchValue({
      totalUnits,
      totalInventory: totalUnits,
      totalPrice: parseFloat(totalPrice.toFixed(2))
    }, { emitEvent: false });
  }

  calculateGrandTotal(): void {
    const form = this.inventoryForm;
    const extraDiscount = form.get('extraDiscount')?.value || 0;
    const subTotal = form.get('subTotal')?.value || 0;
    const totalDiscount = form.get('totalDiscount')?.value || 0;
    const paidAmount = form.get('paidAmount')?.value || 0;

    const grandTotal = subTotal - (totalDiscount + extraDiscount);
    const remainingAmount = grandTotal - paidAmount;
    const balanceSummary = form.get('balanceSummary')?.value;

    form.patchValue({
      totalAfterDiscount: grandTotal,
      remainingAmount,
      totalPayable: balanceSummary ? balanceSummary.totalDebit + remainingAmount : remainingAmount
    }, { emitEvent: false });
  }

  isLocationQuantityValid(itemIndex: number): boolean {
    const locationsArray = this.getLocationsArray();
    return !locationsArray.errors?.['locationQuantityExceeded'];
  }
  getLocationQuantityError(itemIndex: number): string {
    const locationsArray = this.getLocationsArray();
    const error = locationsArray.errors?.['locationQuantityExceeded'];
    if (error) {
      return `Total location quantity (${error.current}) exceeds available units (${error.total})`;
    }
    return '';
  }
  // Location management methods
  createLocation(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(0)]]
    });
  }

  getLocationsArray(): FormArray {
    return this.inventoryForm.get('locations') as FormArray;
  }

  addLocation(): void {
    this.getLocationsArray().push(this.createLocation());
  }

  removeLocation(index: number): void {
    this.getLocationsArray().removeAt(index);
  }
  onQuantityChange(): void {
    const locationsArray = this.getLocationsArray();
    locationsArray.updateValueAndValidity();
  }
  patchLocations(locations: any[]): void {
    const locationsArray = this.getLocationsArray();
    locationsArray.clear();
    
    locations.forEach(location => {
      const locationGroup = this.createLocation();
      locationGroup.patchValue(location);
      locationsArray.push(locationGroup);
    });
  }

  resetForm() {
    this.inventoryForm.reset();
    this.initForm();
  }
  // onSubmit() {
  //   const submitObject = {...this.inventoryForm.value};
  //           submitObject.expiryDate = moment(submitObject.expiryDate)
  //             .utcOffset(0, true) 
  //             .startOf('day')
  //             .toISOString();
  //   console.log("submitObject ",submitObject);

  //   if (this.inventoryForm.invalid) {
  //     this.markFormGroupTouched(this.inventoryForm);
  //     return;
  //   }

  //   this.isSubmitting = true;
  //   this.genericService.create(apiType.inventory,submitObject).subscribe({
  //     next(value) {
  //       console.log(value);
  //   this.resetForm();
  //       this.activeModal.close();
   
        
  //     },
  //     error(err) {
  //       this.isSubmitting = false;
  //       console.error(err);
  //     },
  //   })
   
  // }
onSubmit() {
  const submitObject = {...this.inventoryForm.value};
  submitObject.expiryDate = moment(submitObject.expiryDate)
    .utcOffset(0, true) 
    .startOf('day')
    .toISOString();

  if (this.inventoryForm.invalid) {
    this.markFormGroupTouched(this.inventoryForm);
    return;
  }

  this.isSubmitting = true; // Loader start

  this.genericService.create(apiType.inventory, submitObject).subscribe({
    // Yahan Arrow function use karein (next: (value) => {})
    next: (value) => { 
      console.log(value);
      
      this.isSubmitting = false; // Loader stop karein
      this.showSuccessAlert = true; // Success variable true karein
      
      alert("Inventory Saved Successfully!"); // Simple popup (ya ap koi toaster use kr skte hain)
      
      this.resetForm();
      this.activeModal.close(); 
    },
    error: (err) => { // Error me bhi Arrow function use karein
      this.isSubmitting = false; // Error anay par bhi loader stop karein
      console.error(err);
    },
  });
}

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}