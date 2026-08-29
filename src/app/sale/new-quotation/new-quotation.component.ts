import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';


@Component({
  selector: 'app-new-quotation',
  templateUrl: './new-quotation.component.html',
  styleUrls: ['./new-quotation.component.scss']
})
export class NewQuotationComponent implements OnInit {
  quotationForm: FormGroup;
  options: any[] = [];
  locationData: any[] = []; // Store location data for selected products

  constructor(private fb: FormBuilder, private genericService: GenericService) {
    this.quotationForm = this.fb.group({
      quotationId: ['', Validators.required],
      customer: this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.email]],
        phone: [''],
      }),
      items: this.fb.array([]),
      validityDate: ['', Validators.required],
      notes: [''],
    });
  }

  ngOnInit(): void {
    this.addItem(); // Add one item by default
  }

  get items(): FormArray {
    return this.quotationForm.get('items') as FormArray;
  }

  addItem(): void {
    const itemGroup = this.fb.group({
      productId: ['', Validators.required],
      productName: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      total: [{ value: 0, disabled: true }],
    });

    itemGroup.get('quantity')?.valueChanges.subscribe(() => this.updateTotal(itemGroup));
    itemGroup.get('unitPrice')?.valueChanges.subscribe(() => this.updateTotal(itemGroup));

    this.items.push(itemGroup);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
    this.locationData[index] = null; // Clear location data for removed item
  }

  updateTotal(itemGroup: FormGroup): void {
    const quantity = itemGroup.get('quantity')?.value || 0;
    const unitPrice = itemGroup.get('unitPrice')?.value || 0;
    itemGroup.get('total')?.setValue(quantity * unitPrice);
  }

  calculateTotalAmount(): number {
    return this.items.controls.reduce(
      (sum, item) => sum + (item.get('total')?.value || 0),
      0
    );
  }

  onProductSelect(selectedProduct: any, index: number): void {
    if (!selectedProduct) return;
    this.items.at(index).patchValue({
      productId: selectedProduct.productId,
      productName: selectedProduct.productName,
      unitPrice: selectedProduct.unitPrice || 0,
      total: (selectedProduct.unitPrice || 0) * (this.items.at(index).get('quantity')?.value || 1),
    });
    this.locationData[index] = selectedProduct.locations || []; // Store location data
  }
  onSearch(search: any, productId?:any): void {


    let query:any = { };
    let previousStock:any = { };
    let searchTerm = search.term;
    
    if (searchTerm.trim() !== '') {
      if(productId){
        query.productId = searchTerm;
        // previousStock.productId = searchTerm;
      }else{
        query.name = searchTerm;
        // previousStock.productName = searchTerm;
      }

      this.genericService.getAllWithQuery(apiType.inventory ,query)
      .subscribe(
        results => {
          if(results && results.length){
            this.options = results.map((item: any) => ({
              ...item,
              productName: item.productRef.name,
              productId: item.productRef.productId
            
            }))
          }else{
            this.options = [];
          }
          
          
        },
        error => {
          console.error('Error:', error);
        }
      );
  } else {
    this.options = []; // Clear options if search term is empty
  }

  }

  onSubmit(): void {
    if (this.quotationForm.valid) {
      const quotation = {
        ...this.quotationForm.value,
        totalAmount: this.calculateTotalAmount(),
        status: 'draft',
      };
      this.genericService.create(apiType.quotation, quotation).subscribe(
        (response) => {
          console.log('Quotation saved:', response);
          this.quotationForm.reset();
          this.items.clear();
          this.addItem(); // Reset form with one empty item
        },
        (error) => {
          console.error('Error saving quotation:', error);
        }
      );
    }
  }
}