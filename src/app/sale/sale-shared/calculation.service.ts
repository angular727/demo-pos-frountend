import { Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class SaleCalculationsService {
  constructor() { }

  calculateTotals(sale: any): void {
    // const formArray = productForm.get('saleDetail') as FormArray;
   
    let subTotal = 0;
    let totalDiscount = 0;
    let grandTotal = 0;
   
    // Calculate subtotal and total saleDiscount
  sale.saleDetail.forEach(product => {
  const salePrice = +product.salePrice || 0;
  const saleQuantity = +product.saleQuantity || 0;
  const saleDiscount = +product.saleDiscount || 0; // This is now a flat amount, not a percentage

  if (saleQuantity && salePrice) {
    // 1. Calculate totalPrice with flat discount
    // The previous formula was: saleQuantity * salePrice * (1 - saleDiscount / 100)
    // Now, it's (saleQuantity * salePrice) - saleDiscount
    let itemTotalPriceBeforeDiscount = saleQuantity * salePrice;
    let totalPrice = itemTotalPriceBeforeDiscount - saleDiscount;

    // Ensure totalPrice doesn't go below zero if discount is too high
    if (totalPrice < 0) {
      totalPrice = 0;
    }

    product['totalPrice'] = parseFloat(totalPrice.toFixed(2));
  }

  subTotal += salePrice * saleQuantity;

  // 2. Calculate totalDiscount for the summary
  // Previously: (salePrice * saleQuantity * saleDiscount) / 100
  // Now, simply add the flat saleDiscount for each product to totalDiscount
  totalDiscount += saleDiscount;
});


    // Calculate total after saleDiscount
    let totalAfterDiscount = subTotal - totalDiscount;

    // Update form controls with calculated values
    sale['subTotal'] = subTotal;
    sale['totalDiscount'] = totalDiscount;
    sale['totalAfterDiscount'] = totalAfterDiscount;
    
    // productForm.get('subTotal').setValue(subTotal);
    // productForm.get('totalDiscount').setValue(totalDiscount);
    // productForm.get('totalAfterDiscount').setValue(totalAfterDiscount);

    this.customerBalanceAdjust(sale);
    return sale;
  }

  customerBalanceAdjust(sale: FormGroup): void {
    // Round up totalAfterDiscount to nearest whole number
    let totalAfterDiscount = Math.ceil(+sale['totalAfterDiscount'] || 0);

    if (sale['deliveryCharges']) {
      totalAfterDiscount += Math.ceil(+sale['deliveryCharges']);
    }

    sale['totalAfterDiscount'] = totalAfterDiscount;

    // Round up grandTotal and remainingAmount
    sale['grandTotal'] = Math.ceil(totalAfterDiscount + (+sale['outstandingBalance'] || 0));

    sale['remainingAmount'] = Math.ceil(sale['grandTotal'] - (+sale['receivedAmount'] || 0));
}
 
}