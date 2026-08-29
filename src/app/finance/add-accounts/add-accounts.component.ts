import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';

import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
@Component({
  selector: 'app-add-accounts',
  templateUrl: './add-accounts.component.html',
  styleUrls: ['./add-accounts.component.scss']
})
export class AddAccountsComponent implements OnInit {
  @Input() message;
  @Input() data;
  editMode=false;
  types:any
  accountForm: FormGroup;
  isSubmitting = false
  banks:any 
  paymentMethods= ['Bank', 'Cash','Debit Card', 'EasyPaisa', 'jazzCash', 'others'];
  constructor(private formBuilder: FormBuilder, private genericService: GenericService, private ngbActiveModal : NgbActiveModal , private popupService: PopupService,) { }

  ngOnInit(): void {
   this.getAllBanks();
    this.initaccountForm();

    if(this.data){

      // this.categoryForm.patchValue(this.data);
      this.accountForm.patchValue(this.data);
      this.editMode =true
    }
  }

  getAllBanks(){
    this.genericService.getAll(apiType.bank).subscribe(
      {
        next: (data:any) => {
         this.banks = data[0].banks;
        
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }



  initaccountForm() {
    this.accountForm = this.formBuilder.group({
      accountType: ['', Validators.required],
      accountTitle:['', Validators.required],
      accountNo: ['', [Validators.required]],
      description: [''],
 
      accountOwner: [''],
      branchAddress: [''],
      openingBalance:[''],

     
    });
    // this.accountForm.get('openingBalance').valueChanges.subscribe(
    //   (value) => {
    //     if(value){
    //       this.accountForm.get('amountPayable').setValue(value);
    //     }
    //     console.log("value--",this.accountForm.value);
    //   }
      
    // )
  }

  onSubmit(): void {
    // Process the form submission here (e.g., add the new category to the category list)
    if (this.accountForm.valid) {
      this.isSubmitting = true;
    if(this.editMode){
console.log("update account ", this.accountForm.value);
      this.genericService.updateById(apiType.paymentAccount, this.accountForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.accountForm.reset();
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update account Successfully')
             
      
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.paymentAccount,this.accountForm.value).subscribe(
      {
        next: (data:any) => {
          this.accountForm.reset();
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Payment Account Added Successfully')
         
       
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
      }
    }
  }

    addPhone() {
      const subcategoriesArray = this.accountForm.get('morePhone') as FormArray; // Type assertion
      subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
    }
  
    // Remove units from FormArray
    removesubcategories(index: number) {
      const subcategoriesArray = this.accountForm.get('morePhone') as FormArray; // Type assertion
      subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
    }




    closeModal() {
      this.ngbActiveModal.dismiss('Cross click');
    }

}