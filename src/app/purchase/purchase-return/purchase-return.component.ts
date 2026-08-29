import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';

import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
@Component({
  selector: 'app-purchase-return',
  templateUrl: './purchase-return.component.html',
  styleUrls: ['./purchase-return.component.scss']
})
export class PurchaseReturnComponent implements OnInit {

  returnForm: FormGroup;
  purchases: any[] = [];
  selectedPurchase: any = null;

  constructor(
    private fb: FormBuilder,
    private genericService: GenericService,
    private popupService: PopupService,
    private router: Router
  ) {
    this.returnForm = this.fb.group({
      purchaseRef: ['', Validators.required],
      returnItems: this.fb.array([]),
      reason: [''],
    });
  }

  ngOnInit(): void {
    this.loadPurchases();
  }

  get returnItems(): FormArray {
    return this.returnForm.get('returnItems') as FormArray;
  }

  loadPurchases(): void {
    this.genericService.getAll(apiType.purchase).subscribe({
      next: (data: any) => {
        this.purchases = data;
      },
      error: (err) => {
        console.error('Error loading purchases:', err);
        this.popupService.openModal('error', 'Failed to load purchases');
      },
    });
  }

  onPurchaseSelect(event: any): void {
    this.selectedPurchase = event;
    this.genericService.getSingle(apiType.purchase, event._id).subscribe({
      next: (data: any) => {
        this.selectedPurchase = data;
        this.populateReturnItems(data.itemDetails);
      },
      error: (err) => {
        console.error('Error fetching purchase details:', err);
        this.popupService.openModal('error', 'Failed to load purchase details');
      },
    });
  }

  populateReturnItems(itemDetails: any[]): void {
    this.returnItems.clear();
    itemDetails.forEach((item) => {
      this.returnItems.push(
        this.fb.group({
          productRef: [item.productRef, Validators.required],
          totalUnits: [item.totalUnits, Validators.required],
          returnQuantity: [
            '',
            [Validators.min(0), Validators.max(item.totalUnits)],
          ],
          unitPrice: [item.unitPrice, Validators.required], // Include unitPrice from original purchase
          totalPrice: [item.totalPrice], // Optional: for reference
          discount: [item.discount || 0], // Include discount from purchase
          batchNumber: [item.batchNumber], // Optional: for reference
        })
      );
    });
  }

  hasReturnItems(): boolean {
    return this.returnItems.controls.some(
      (control) => control.get('returnQuantity').value > 0
    );
  }

  calculateTotalReturnPricing(returnItems: any[]): number {
    return returnItems.reduce((total, item) => {
      const returnQty = item.returnQuantity || 0;
      const unitPrice = item.unitPrice || 0;
      const discount = item.discount || 0; // Discount as a percentage (e.g., 5 for 5%)
  
      // Calculate the discounted unit price
      const discountedUnitPrice = unitPrice * (1 - discount / 100);
      
      // Calculate the total for this item (returnQty * discountedUnitPrice)
      const itemTotal = returnQty * discountedUnitPrice;
  
      // Add to running total
      return total + itemTotal;
    }, 0);
  }
  calculateTotalReturnQuantity(returnItems: any[]): number {
    return returnItems.reduce((total, item) => {
      const returnQty = item.returnQuantity || 0;
      return total + returnQty;
    }, 0);
  }
  submitReturn(): void {
    if (this.returnForm.valid && this.hasReturnItems()) {
      const filteredReturnItems = this.returnItems.value.filter(
        (item) => item.returnQuantity > 0
      );
      const totalReturnPricing = this.calculateTotalReturnPricing(filteredReturnItems);
      const totalReturnQuantity = this.calculateTotalReturnQuantity(filteredReturnItems);
  
      const returnData = {
        purchaseRef: this.returnForm.value.purchaseRef._id,
        returnItems: filteredReturnItems,
        totalReturnPricing: parseFloat(totalReturnPricing.toFixed(2)), // Round to 2 decimals
        totalReturnQuantity: totalReturnQuantity,
        reason: this.returnForm.value.reason,
      };
  
      console.log('Return Data:', returnData); // Debugging
  
      this.genericService.create(apiType.purchaseReturn, returnData).subscribe({
        next: (response: any) => {
          this.popupService.openModal(TriggerNames.success, 'Purchase return submitted successfully');
          this.returnForm.reset();
          this.selectedPurchase = null;
          this.router.navigate(['purchase/purchase-list']);
        },
        error: (err) => {
          console.error('Error submitting return:', err);
          this.popupService.openModal('error', 'Failed to submit purchase return');
        },
      });
    }
  }
}