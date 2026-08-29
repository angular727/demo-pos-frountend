import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-customer-rate',
  templateUrl: './customer-rate.component.html',
  styleUrls: ['./customer-rate.component.scss']
})
export class CustomerRateComponent implements OnInit {
  orderForm: FormGroup;
  customers: any[] = [];
  products: any[] = [];
  rates: any[] = [];
  errorMessage: string = '';
  rateId:any
  loading:boolean = true
  constructor(
    private fb: FormBuilder,
    private genericService: GenericService,
    private popupService: PopupService
  ) {
    this.orderForm = this.fb.group({
      customer: ['', Validators.required],
      product: ['', Validators.required],
      rate: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.fetchCustomers();
    this.fetchProducts();
    this.getAllRates();
  }

fetchCustomers() {
  this.genericService.getAll(apiType.users).subscribe(data => {
    if (data && Array.isArray(data)) {
      this.customers = data.filter(user => user.role === 'Customer');
    }
  });
}


  fetchProducts() {
    this.genericService.getAll(apiType.product).subscribe(data => {
      this.products = data;
    });
  }

  getAllRates() {
    this.genericService.getAll(apiType.rate).subscribe({
      next: (data: any) => {
        this.rates = data;
        this.loading = false
        console.log('this.rates', this.rates);
      },
      error: (error: any) => {
        console.log("error", error);
      }
    });
  }

  // onProductChange(event: Event) {
  //   const selectedProductId = (event.target as HTMLSelectElement).value;
  //   const selectedProduct = this.products.find(product => product._id === selectedProductId);
    
  //   // Clear the error message when a new product is selected
  //   this.errorMessage = '';
  
  //   console.log('Selected Product:', selectedProduct);
  // }
  

  // checkDuplicateCustomerProduct(customerId: string, productId: string): boolean {
  //   return this.rates.some(rate => rate.customer._id === customerId && rate.product._id === productId);
  // }

onSubmit() {
  if (this.orderForm.valid) {
    if(this.rateId){   
      const selectedCustomer = this.orderForm.value;
      this.genericService.updateById(apiType.rate, selectedCustomer ,this.rateId).subscribe({
        next: (data) => {
          console.log('Order submitted successfully:', data);
          const options = {
            message: 'Update Successful',
           triggerName: TriggerNames.success
          };
          this.orderForm.reset();
          // this.popupService.openModal({success:true},"Update Successful");

          this.popupService.openModal(options.triggerName, options).subscribe({
            next: (res) => {

            }
          });



          this.rateId = null
          this.getAllRates()
        },
        error: (error) => {
          this.popupService.openModal({ error: true }, error);
        },
      })
    }else{
  const selectedCustomer = this.orderForm.value;
      this.genericService.create(apiType.rate, selectedCustomer).subscribe({
        next: (data) => {
          console.log('Order submitted successfully:', data);
          this.orderForm.reset();
          this.popupService.openModal({ success: true }, "Add Successful");
          this.getAllRates()
        },
        error: (error) => {
          console.error('Error submitting order:', error);
          this.popupService.openModal({ error: true }, error);
        },
      })
    }
  }
}

  onEdit(rate:any){
    this.rateId = rate._id
  console.log('Rate' , rate)
  this.orderForm.patchValue({
   customer: rate?.customer._id, 
   product: rate?.product._id, 
   rate: rate?.rate,           
  })
}
// del(rate:any){
//   console.log('Rate' , rate)
//   this.genericService.deleteSingle(apiType.rate , rate._id).subscribe((data:any)=>[
//     console.log('Del' , data),
//     this.popupService.openModal({success:true},"Delete Successful"),
//     this.getAllRates()
//   ])
// }






onCustomerChange(event: Event) {
  const selectedCustomerId = (event.target as HTMLSelectElement).value;
  console.log('Selected Customer ID:', selectedCustomerId);
  this.check()
}

onProductChange(event: Event) {
  const selectedProductId = (event.target as HTMLSelectElement).value;
  console.log('Selected Product ID:', selectedProductId);
  this.check()
}

check(){
  const pramObj = {
    customer: this.orderForm.value.customer,
    product: this.orderForm.value.product
  }
 console.log(pramObj)
  if(pramObj.customer && pramObj.product){
  this.genericService.getAllWithQuery(apiType.rate , pramObj).subscribe((data:any)=>{
  console.log('pramObj Result:', data);  
  if(data.length > 0){
    this.errorMessage = 'This customer already has a rate for this product.';
    this.orderForm.invalid
  }else{
    this.errorMessage = '';
  }
  })
}

}

}










// .....................
// onSubmit() {
    
//   // if (this.orderForm.valid) {
//   //   if(this.rateId){   
//   //     const selectedCustomer = this.orderForm.value;
//   //     this.genericService.updateById(apiType.rate, selectedCustomer ,this.rateId).subscribe({
//   //       next: (data) => {
//   //         console.log('Order submitted successfully:', data);
//   //         this.orderForm.reset();
//   //         this.getAllRates()
//   //       },
//   //       error: (error) => {
//   //         console.error('Error submitting order:', error);
//   //       },
//   //     })
//   //   }else{
//   // const selectedCustomer = this.orderForm.value;
//   //     this.genericService.create(apiType.rate, selectedCustomer).subscribe({
//   //       next: (data) => {
//   //         console.log('Order submitted successfully:', data);
//   //         this.orderForm.reset();
//   //         this.getAllRates()
//   //       },
//   //       error: (error) => {
//   //         console.error('Error submitting order:', error);
//   //       },
//   //     })
//   //   }
//   // }
// }
// onEdit(rate:any){
//   console.log('Rate' , rate?.customer.name)
//   this.orderForm.patchValue({
//    customer: rate?.customer._id, 
//    product: rate?.product._id, 
//    rate: rate?.rate,           
//   })
// }