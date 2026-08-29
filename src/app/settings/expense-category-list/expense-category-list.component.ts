import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-expense-category-list',
  templateUrl: './expense-category-list.component.html',
  styleUrls: ['./expense-category-list.component.scss']
})
export class ExpenseCategoryListComponent implements OnInit {

  dataLength = -1;
  expensecategory:any
  expenseData:any
  loading:boolean=true
  constructor(private genericService:GenericService , private popupService:PopupService) { }


  ngOnInit(): void {
    this.getAllexpense()
  }

  getAllexpense(){
    this.genericService.getAll(apiType.expensecategory).subscribe(
      {
        next: (data:any) => {
         this.expensecategory = data;
         this.expenseData=data
         console.log('this.expensecategory' , this.expensecategory)
         this.dataLength =this.expensecategory.length
        //  console.log(' this.dataLength' ,  this.dataLength)
         this.loading = false; 
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }


     openModal(){
       const options={triggerName: TriggerNames.addExpenseCategory , message: "Add Expense Category"}
      this.popupService.openModal(options.triggerName , options)
      .subscribe({
        next:(res)=>{
          console.log("res is",res)
        }
      })
    }

    onEdit(action,product?){
      const options={triggerName: TriggerNames.addExpenseCategory , message: product , action:"edit"}
     this.popupService.openModal(options.triggerName , options)
     .subscribe({
       next:(res)=>{
         console.log("res is",res)
       }
     })
   }


  // onBtnClick(action,product?){

  //   let data:any = {}
  //     if(action=='add'){
  //       data.action = 'Add Expense Category'
  //     }else if(action=='edit'){
  //       data.action = 'Edit Expense Category'
  //     }
  //     data.product = product;
      
  //     // this.settingPopupService.openModal({addExpenseCategory:true},data.action,data.product)
  //     // .subscribe((result:any) => {
  //     // if(result){
    
  //     // }
  //     // })
  //   }



    onDelete(category){
   
      if(confirm("Are you sure to delete this category?")){
     this.genericService.deleteSingle(apiType.expensecategory, category._id).subscribe(
      {
        next: (data:any) => {
          alert('category Delete')
        },
        error: (error:any) => {
          console.log(error);
        }
      })
    }
    }  
}
