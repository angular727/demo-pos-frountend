import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
// import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal/modal-ref';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

import { Observable, Subject, of, OperatorFunction } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError, tap, map } from 'rxjs/operators';
@Component({
  selector: 'app-add-customer',
  templateUrl: './add-customer.component.html',
  styleUrls: ['./add-customer.component.scss']
})
export class AddCustomerComponent implements OnInit {

  @Input() message;
  @Input() data;
    @ViewChild('instance', {static: true}) instance: NgbTypeahead;
    searching = false;
  editMode=false;
  types:any
  customerForm: FormGroup;
  paymentAccounts:any;
  isSubmitting = false;
  constructor(private formBuilder: FormBuilder, private genericService: GenericService, private ngbActiveModal : NgbActiveModal , private popupService: PopupService,) { }

  ngOnInit(): void {
    this.getAllCustomerTypes()
    this.initCustomerForm()
    console.log("customer is ", this.data)
    if(this.data?._id){

      // this.categoryForm.patchValue(this.data);
      this.customerForm.patchValue(this.data);
      this.editMode =true
    }

    this.genericService.getAll(apiType.paymentAccount)
    .subscribe({
      next:(data)=>{
        this.paymentAccounts =  data
      }
    })
  }

  initCustomerForm() {
    this.customerForm = this.formBuilder.group({
      name: ['', Validators.required],
      businessName:[''],
      email: ['', [ Validators.email]],
      phone: [''],
      city: [''],
      address: [''],
      // paymentMethod:[''],
      address1: [''],
      morePhone: this.formBuilder.array([]),
      type: ['Retail', Validators.required], 
      whatsapp: [''],
      pageLink: [''],
      refferedBy: [''],
      // openingBalance: [''],
      // amountPayable: [''],
      ownerName:[''],
    });
     // Add the conditional validator
    //  this.customerForm.get('openingBalance').valueChanges.subscribe(value => {
    //   const paymentMethodControl = this.customerForm.get('paymentMethod');
    //   if (value) {
    //     paymentMethodControl.setValidators([Validators.required]);
    //   } else {
    //     paymentMethodControl.clearValidators();
    //   }
    //   paymentMethodControl.updateValueAndValidity();
    // });
  }

  searchcustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) =>
      text$.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.searching = true),
        switchMap(term => {
          if (term.length < 1) {
            return of([]);
          }
          // Call your existing search method
          return this.oncustomerSearchInternal(term).pipe(
            map(results => {
            
              console.log("result is ", results)
              // If no results and text entered, add custom option
              if (results.length === 0 && term.trim()) {
                return [];
              }
              
              return results;
            }),
            catchError(() => {
              return of([]);
            })
          );
        }),
        tap(() => this.searching = false)
      )
  
    // Format the display value
    formatcustomerName = (customer: any) => customer.name ? customer.name : customer;
  
    // Handle selection
    oncustomerSelect(event: any) {
      // If from dropdown
      console.log('Existing customer selected:',event);
  
   
    }
  
  
    // Convert your existing search method to return Observableprivate
     oncustomerSearchInternal(term: string): Observable<any[]> {
    // Create your query
    const query = {name:term}; // Modify query format as needed
    
    console.log("name is insid esearch ", term)
    // Return the API call as an Observable
    return this.genericService.getAllWithQuery(apiType.customer, query).pipe(
      catchError(error => {
        console.error('Error searching customers:', error);
        return of([]); // Return empty array on error
      })
    );
  }
  onSubmit(): void {
this.customerForm.value
  //  return;
    if (this.customerForm.valid) {
      this.isSubmitting = true;
    if(this.editMode){
console.log("update customer ", this.customerForm.value);
      this.genericService.updateById(apiType.customer, this.customerForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.customerForm.reset();
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update Customer Successfully')
             
      
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.customer,this.customerForm.value).subscribe(
      {
        next: (data:any) => {
          this.customerForm.reset();
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add Customer Successfully')
         
       
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
      }
    }
  }

    addPhone() {
      const subcategoriesArray = this.customerForm.get('morePhone') as FormArray; // Type assertion
      subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
    }
  
    // Remove units from FormArray
    removesubcategories(index: number) {
      const subcategoriesArray = this.customerForm.get('morePhone') as FormArray; // Type assertion
      subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
    }


    getAllCustomerTypes(){
      this.genericService.getAll(apiType.customerType).subscribe(
        {
          next: (data:any) => {
          
           this.types = data[0].types;
          },
          error: (error:any) => {
            console.log("error",error);
          }
        })
    }


    closeModal() {
      this.ngbActiveModal.dismiss('Cross click');
    }

}

