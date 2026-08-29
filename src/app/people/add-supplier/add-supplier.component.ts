import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

import { Observable, Subject, of, OperatorFunction } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError, tap, map } from 'rxjs/operators';

@Component({
  selector: 'app-add-supplier',
  templateUrl: './add-supplier.component.html',
  styleUrls: ['./add-supplier.component.scss']
})
export class AddSupplierComponent implements OnInit {
  @Input() message;
  @Input() data;
  @ViewChild('instance', {static: true}) instance: NgbTypeahead;
  searching = false;
  private searchTerms = new Subject<string>();
  editdata:any
  editMode=false;
  paymentAccounts:any = []
  supplierForm: FormGroup;
  isSubmitting = false;
  suppliers:any
  constructor(private formBuilder: FormBuilder, private genericService: GenericService, private ngbActiveModal : NgbActiveModal , 
    private popupService:PopupService) { }

  ngOnInit(): void {
    console.log('data.........!' ,this.data)
    this.editdata = this.data
    this.data = this.editdata
    this.genericService.getAll(apiType.paymentAccount)
    .subscribe({
      next:(data)=>{
        this.paymentAccounts =  data
      }
    })
    this.createForm()
   
    if(this.data){
console.log("this.data ", this.data)
      // this.categoryForm.patchValue(this.data);
      this.supplierForm.patchValue(this.data);
      this.editMode =true
    }
  }

  createForm() {
    this.supplierForm = this.formBuilder.group({
      name: ['',  Validators.required],
    
      address: [''],
      ownerName: [''],
      email: [''],
      phone: [''],
      // openingBalance: [''],
      whatsapp: [''],
      weChat:['',],
      supplierType: ['' ], // Defaulting to 'a',
      
      QRImage: [''],
      
      businessName: [''],
      address1: [''],
      city: [''],
    });

   
  }
   searchSupplier: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.searching = true),
      switchMap(term => {
        if (term.length < 1) {
          return of([]);
        }
        // Call your existing search method
        return this.onSupplierSearchInternal(term).pipe(
          map(results => {
          
            console.log("result is ", results)
            // If no results and text entered, add custom option
            if (results.length === 0 && term.trim()) {
              return [  ];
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
  formatSupplierName = (supplier: any) => supplier.name ? supplier.name : supplier;

  // Handle selection
  onSupplierSelect(event: any) {
    // If from dropdown
    console.log('Existing supplier selected:',event);

 
  }


  // Convert your existing search method to return Observableprivate
   onSupplierSearchInternal(term: string): Observable<any[]> {
  // Create your query
  const query = {name:term}; // Modify query format as needed
  
  console.log("name is insid esearch ", term)
  // Return the API call as an Observable
  return this.genericService.getAllWithQuery(apiType.supplier, query).pipe(
    catchError(error => {
      console.error('Error searching suppliers:', error);
      return of([]); // Return empty array on error
    })
  );
}
  

onSubmit(): void {
  const supplierSelected = this.supplierForm.get('name').value;
 
  if(supplierSelected?._id || typeof supplierSelected !== 'string')   {
    this.supplierForm.get('name').setValue(supplierSelected.name );
  }else if(!supplierSelected){
    alert("supplier name is not valid")
   return
  }


    if (this.supplierForm.valid) {
      this.isSubmitting = true;
  
      // Check if we are in edit mode and if data._id exists
      if (this.editMode && this.data?._id) {
        this.genericService.updateById(apiType.supplier, this.supplierForm.value, this.data._id).subscribe({
          next: (data: any) => {
            this.ngbActiveModal.close({ update: true, data: data });
            this.supplierForm.reset();
          },
          error: (error: any) => {
            console.log("error", error);
            this.popupService.openModal({ error: true }, 'Invalid Data');
          }
        });
      } else {
        // If there is no data._id, treat it as a new entry
        this.genericService.create(apiType.supplier, this.supplierForm.value).subscribe({
          next: (data: any) => {
            this.ngbActiveModal.close(data);
            this.supplierForm.reset();
          },
          error: (error: any) => {
            console.log("error", error);
            this.popupService.openModal({ error: true }, 'Invalid Data');
          }
        });
      }
    }
  }
  
    closeModal(){
      this.ngbActiveModal.dismiss('Cross Close')
    }


}
