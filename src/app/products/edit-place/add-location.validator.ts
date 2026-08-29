import { AbstractControl, FormArray, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

// Custom validator to check if sum of location quantities exceeds total quantity
export function locationQuantityValidator(): ValidatorFn {
    return (formArray: AbstractControl): ValidationErrors | null => {
      const locationArray = formArray as FormArray;
      const parentForm = locationArray.parent as FormGroup;
      
      if (!parentForm) {
        return null;
      }
  
      const totalUnits = parentForm.get('totalInventory')?.value || 0;
      const locations = locationArray.controls;
      
      const totalLocationQuantity = locations.reduce((sum, location) => {
        return sum + (Number(location.get('quantity')?.value) || 0);
      }, 0);
  
      return totalLocationQuantity > totalUnits 
        ? { locationQuantityExceeded: { total: totalUnits, current: totalLocationQuantity } }
        : null;
    };
  }