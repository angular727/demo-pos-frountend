import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbCalendar, NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth/auth.service';

import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { GenericService } from 'src/app/services/utilities/generic.service';


import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';


@Component({
  selector: 'app-add-expense',
  templateUrl: './add-expense.component.html',
  styleUrls: ['./add-expense.component.scss']
})
export class AddExpenseComponent implements OnInit {

  @Input() message;
  @Input() data;
  expenseForm: FormGroup;
  editMode: boolean = false;
  category:any
  paymentAccounts:any
  userId:any
  selectedDate: NgbDateStruct;
  formattedDate: string = '';
  showDatepicker = false;
  startDate: NgbDateStruct;
  model: NgbDateStruct;
  dateFormatter:any = new DateFormat()
  constructor(private formBuilder: FormBuilder ,private calendar: NgbCalendar, public ngbActiveModal: NgbActiveModal,private authService:AuthService,
    private genericService:GenericService ,private popupService:PopupService) { }

  ngOnInit(): void {
    this.expenseForm = this.formBuilder.group({
      user: [ Validators.required],
      name: ['',Validators.required],
      expenseCategoryRef: [''],
      expenseBy: [''],
      amount: [''],
      paymentMethod: ['', Validators.required],
      date:[this.dateFormatter.fromISOString(new Date),Validators.required],

      description: [''],
      // date:[new Date().toISOString().slice(0, 10)],
  
    });
    this.getCruntUser()
    this.getPaymentMethod();
    this.getExpenseCategory()
   
    if(this.data){
      this.editMode = true;
      console.log("data is ", this.data)
      const date= this.dateFormatter.fromISOString(this.data.date)
        this.expenseForm.patchValue({...this.data, date});
  
      }
      this.startDate = this.calendar.getToday();
      // console.log('expenseForm' , this.expenseForm)
  }
 

  onSubmit(): void {
    const dateValue = this.expenseForm.get('date')?.value;
    if(dateValue){
      
      const isoDate =  this.dateFormatter.convertNgbDateToISOString(dateValue);
      this.expenseForm.patchValue({ date: isoDate });
    }
   
    console.log("form is ",this.expenseForm.value)
    
    // Process the form submission here (e.g., add the new category to the category list)
    if(this.editMode){
console.log("update courier ", this.expenseForm.value);
      this.genericService.updateById(apiType.expense, this.expenseForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.expenseForm.reset();
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update expense Successfully')
             
      
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.expense,this.expenseForm.value).subscribe(
      {
        next: (data:any) => {
          this.expenseForm.reset();
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add expense Successfully')
         
       
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
      }
    }
  closeModal(){
    this.ngbActiveModal.dismiss('Cross Close')
  }
  
 

 
  getExpenseCategory() {
    this.genericService.getAll(apiType.expensecategory).subscribe((data: any) => {
      console.log('data category', data);
      this.category = data;
      
      if (this.editMode && this.data && this.data.expenseCategoryRef) {
     
        this.expenseForm.patchValue({ expenseCategoryRef: this.data.expenseCategoryRef });
      }
    });
  }

  getPaymentMethod() {
    this.genericService.getAll(apiType.paymentAccount).subscribe({
      next: (data: any) => {
        this.paymentAccounts = data;
        console.log('this.paymentAccounts', this.paymentAccounts);

        if (this.editMode && this.data && this.data.paymentMethod) {
          const paymentMethodId = this.data.paymentMethod._id; // Assuming paymentMethod is an object with _id
          this.expenseForm.patchValue({ paymentMethod: paymentMethodId });
        }
      }
    });
  }

getCruntUser(){
  this.authService.getUserDetails()
     .subscribe((user:any)=>{
   
       if(user){
         this.userId = user._id
         this.expenseForm.patchValue({user:this.userId})
         console.log('user' , this.userId)
       }
     
       
     })
   }

}
