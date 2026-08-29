import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-sale-return',
  templateUrl: './sale-return.component.html',
  styleUrls: ['./sale-return.component.scss']
})
export class SaleReturnComponent implements OnInit {

  returnForm: FormGroup;
  showReturnForm: boolean = false;
  productForm: FormGroup;
  options:any=[];
  editMode: boolean = false;
  customer:any =[]
 totalReturnedQuantity:number = 0;
  invoiceSearched:any = {};
  constructor(private fb: FormBuilder, private genericService: GenericService  , private alertPopup:PopupService ) { }


  
  ngOnInit(): void {

// Initialize the form
this.productForm = this.fb.group({
  batchNumber:[''],
  saleDetail: this.fb.array([
    
  ]),
  _id: [''],
  orderNo: [''],
   wCustomerName: [''],
  customerRef: ['', [Validators.required]],
  walkingCustomer: [false],
  wCustomerPhone: [''],
  paymentMethod: ['', Validators.required],
  accountType: [''],
  accountNumber: [''],
  deliveryChargesIncluded: [false],
  deliveryCharges: [''],
  paymentMadeBy: [''],
  subTotal: [''],
  totalDiscount: [''],
  totalAfterDiscount: [''],
  grandTotal: [''],
  receivedAmount: [''],
  remainingAmmount: [''],
  previousePayable:[''],
  previouseAdvance:[''],
  updateLedger: [true],
  totalReturnAmount:[''],
  totalReturnQuantity:[''],
});
    
  
  
  }

  onInvoiceSelect(event) {
    console.log("event is  ", event)
    // Check if invoiceSearched exists and has saleDetail property
    if (this.invoiceSearched && this.invoiceSearched?.saleDetail?.length>0) {
        // Patch the main value of the form with the invoiceSearched object
        this.productForm.patchValue(this.invoiceSearched);

        // Reset saleDetail array
        const saleRefArray = this.productForm.get('saleDetail') as FormArray;
        saleRefArray.clear();

        // Verify if this.invoiceSearched.saleDetail is iterable
        if (Array.isArray(this.invoiceSearched.saleDetail)) {
            // Iterate over invoiceSearched.saleDetail and add them to the saleDetail array
            for (let product of this.invoiceSearched.saleDetail) {
                const newProduct = this.createProduct(product);
                saleRefArray.push(newProduct); // Push to the FormArray, not this.saleDetail
            }
        } else {
            console.error('Error: this.invoiceSearched.saleDetail is not iterable');
        }

        // Subscribe to value changes for returnQuantity in each product
        saleRefArray.controls.forEach((productControl,index) => {
            productControl.get('returnQuantity').valueChanges.subscribe(value => {
              const saleQuantity = productControl.get('saleQuantity').value;
              const returnQuantity = productControl.get('returnQuantity').value;
              if (returnQuantity > saleQuantity) {
                productControl.get('returnQuantity').setErrors({ exceedSaleQuantity: true });
                console.error(`Return quantity exceeds sale quantity for product at index ${index}`);
            } else {
                productControl.get('returnQuantity').setErrors(null);
            }
              let returnPrice = productControl.get('returnQuantity').value * productControl.get('salePrice').value * (1 - productControl.get('saleDiscount').value / 100);
              returnPrice = parseFloat(returnPrice.toFixed(2));
                this.calculateTotalReturnedsaleRef();
              //calculate remaining quantity
              productControl.get('remainingQuantity').setValue(saleQuantity - returnQuantity);
          
              productControl.get('returnPrice').setValue(returnPrice);
                this.productForm.get('totalReturnAmount').setValue(this.totalReturnedsaleRef);
                this.productForm.get('totalReturnQuantity').setValue(this.totalReturnedQuantity);
            });
        });
    } else {
        console.error('Error: this.invoiceSearched or its saleDetail property does not exist');
    }
}




  onSearch(search: any, productId?:any): void {
    // console.log('productId' , productId)

    let query:any = { };
  
    let searchTerm = search.term;
    // console.log('searchTerm:', searchTerm);
    if (searchTerm.trim() !== '') {
     
        query.orderNo = searchTerm;
    console.log('query.orderNo:', query);

       
      
   
      this.genericService.getAllWithQuery(apiType.sale,query)
        .subscribe(
          results => {
            console.log('results..........:', results);
            this.options = results;
          },
          error => {
            console.error('Error:', error);
          }
        );
    } else {
      this.options = []; // Clear options if search term is empty
    }
  }
  getInvoiceCustomer(){
    this.genericService.getSingle(apiType.customerLedger,  this.invoiceSearched?.customerRef?._id).subscribe(
      {
        next: (data:any) => {
        
      this.customer = data;
      if(this.customer?.name){
    //  console.log("customer ---",this.customer);
        this.productForm.get('customerRef').setValue(this.customer);
       
  }else{
    this.productForm.get('customerRef').setValue('')
  }
      // console.log("productForm inside customer ",this.productForm);
        },
        error: (error:any) => {
          console.error("error",error);
        }
      })
  }
  get saleDetail(): FormArray {
    return this.productForm.get('saleDetail') as FormArray;
  }
  createProduct(product): FormGroup {
    return this.fb.group({
      batchNumber: [product.batchNumber],
     
      totalStock: [product.totalStock],
      saleQuantity: [product.saleQuantity ],
      salePrice: [product.salePrice],
      saleDiscount: [product.saleDiscount || 0],
      totalPrice: [product.totalPrice],
      description:[product.description],
      crossSign: [product.crossSign],
      // quantity:[product?.quantity || 0],
      remainingQuantity:[product?.saleQuantity || 0],
      price:[product?.price || 0],
      topLeft:[product?.topLeft || ''],
      productRef:[product?.productRef._id ],
      productName:[product?.productRef.name || ''],
      productId:[product?.productRef.productId || ''],
      topRight:[product?.topRight || ''],
      bottomLeft:[product?.bottomLeft || ''],
      bottomRight:[product?.bottomRight || ''],
      images:[product?.images],
      previouseSale:[product?.previouseSale],
      returnQuantity:[product?.returnQuantity || 0],
      discount:[product?.discount || 0],
      returnPrice:[product?.returnPrice || 0],

    });
  
  }
  totalReturnedsaleRef:number=0
  // quantityValidator(): ValidatorFn {
  //   return (control: AbstractControl): { [key: string]: any } | null => {
  //     const saleQuantity = control.value;
  //     const totalStock = control.parent?.get('totalStock').value;
  //     if (saleQuantity > totalStock) {
  //       return { 'quantityExceedsAvailable': true };
  //     }
  //     return null;
  //   };
  // }
  calculateTotalReturnedsaleRef() {
    console.log("productForm.value  ", this.productForm)
    const saleRefArray = this.productForm.get('saleDetail') as FormArray;
    this.totalReturnedsaleRef = saleRefArray.controls.reduce((total, productControl) => {
      const returnQuantity = +productControl.get('returnQuantity').value | 0;
      const price = +productControl.get('salePrice').value | 0;
      const discount = +productControl.get('saleDiscount').value | 0;
     
      // Calculate total price after discount
      const totalPriceAfterDiscount = price * (1 - discount / 100) || 1;
      // console.log("this.productForm.get('grandTotal').value ",total + (returnQuantity * totalPriceAfterDiscount))
      // Calculate total for returned saleDetail including discount
      return total + (returnQuantity * totalPriceAfterDiscount);
    }, 0);
    this.totalReturnedQuantity = saleRefArray.controls.reduce((total, productControl) => {
      const returnQuantity = +productControl.get('returnQuantity').value | 0;
     
      this.totalReturnedQuantity = returnQuantity
      // Calculate total price after discount
   
      // console.log("this.productForm.get('grandTotal').value ",total + (returnQuantity * totalPriceAfterDiscount))
      // Calculate total for returned saleDetail including discount
      return total+returnQuantity;
    }, 0);
  }
  





  
  searchsaleRef(index: number, control: any) {
    control.valueChanges
      .pipe(
        debounceTime(300), // Adjust the debounce time as needed
        distinctUntilChanged(),
        switchMap((value: string) => {
          // Log the value to console
       
  
          // Determine if the input is a number or a string
          const isNumber = !isNaN(Number(value));
          
          // Construct the query based on whether the input is a number or a string
          const query = isNumber ? { productID: value } : { name: value };
  
          // Call the API service with the constructed query
          return this.genericService.getAllWithQuery(apiType.stock, query);
        })
      )
      .subscribe((results: any[]) => {
        const formArray = this.productForm.get('saleDetail') as FormArray;
        formArray.at(index).patchValue({ saleDetail: results });
      });
  }
  
  // removeProduct(index: number): void {
  //   this.saleDetail.removeAt(index);
  //   this.calculateTotals();
  // }

  toggleDeliveryCharges(event: any): void {
    const included = event.target.checked;
    const deliveryChargesControl = this.productForm.get('deliveryCharges');

    if (included) {
      deliveryChargesControl.setValidators(Validators.required);
    } else {
      deliveryChargesControl.clearValidators();
    }
    deliveryChargesControl.updateValueAndValidity();
  }
  toggleWalkingCustomer(event: any): void {
    const included = event.target.checked;
    const cCustomerNameControl = this.productForm.get('wCustomerName');
    const CustomerNameControl = this.productForm.get('customerName');
    const CustomerRefControl = this.productForm.get('customerRef');
   
  
    if (included) {
      cCustomerNameControl.setValidators(Validators.required);
      CustomerRefControl.clearValidators();
      CustomerNameControl.reset('');
      CustomerRefControl.reset('');
    // Use setValue instead of reset
     
    } else {
      CustomerRefControl.setValidators(Validators.required);
      cCustomerNameControl.clearValidators();
    }
  
    CustomerRefControl.updateValueAndValidity()
      cCustomerNameControl.updateValueAndValidity();
  
  }


  onClear(){
    this.invoiceSearched={}
  }


  onBtnClick(): void {

    if(!this.productForm.value.totalReturnQuantity){
      alert("Please Enter Return Quantity")
      return
    }
    // const saleRefArray = this.productForm.get('saleDetail') as FormArray;
    // saleRefArray.controls.forEach(productControl => {
    //   const remainingQuantity = productControl.get('remainingQuantity').value;
    //   productControl.patchValue({ quantity: remainingQuantity });
    // })
    console.log('productForm:', this.productForm.value)

    this.genericService.saleReturn(apiType.sale,this.productForm.value)
    .subscribe(
        (results:any) => {
          // console.log('results:', results);
          this.alertPopup.openModal({success:true},"Retuned successfully");
          this.productForm.reset();
          // this.alertPopup.openModal({success:true},"Retuned successfully");

          
        },
        error => {
          console.error('Error:', error);
          this.alertPopup.openModal({error:true},'Invalid Data')

        }
      );
  }
    
}
