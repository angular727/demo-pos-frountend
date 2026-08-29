import { AbstractControl, ValidatorFn, FormGroup } from '@angular/forms';

export function matchReceivedAmountValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const group = control as FormGroup;
    const walkingCustomer = group.get('walkingCustomer')?.value;
    const receivedAmount = +group.get('receivedAmount')?.value;
    const grandTotal = +group.get('grandTotal')?.value;
 
    if (walkingCustomer && receivedAmount !== grandTotal) {
      return { 'receivedAmountMismatch': true };
    }
    return null;
  };
}


 // Custom Validator Function
 export function quantityValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
// console.log("data",data)
    const saleQuantity = control.value;
    const totalInventory = control.parent?.get('totalInventory')?.value;
    const editQuantity = control.parent?.get('editQuantity')?.value;
      const allquantity = control.parent?.get('allquantity')?.value;
     
    if (saleQuantity > (allquantity )) {
      return { 'quantityExceedsAvailable': true };
    }
    return null;
  };
}