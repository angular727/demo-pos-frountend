import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-bank-list',
  templateUrl: './bank-list.component.html',
  styleUrls: ['./bank-list.component.scss']
})
export class BankListComponent implements OnInit {
  dataLength = -1;
  banks:any
  bankData:any
  loading:boolean=true
  constructor(private genericService:GenericService , private popupService:PopupService) { }


  ngOnInit(): void {
    this.getAllBanks()
  }

  getAllBanks(){
    this.genericService.getAll(apiType.bank).subscribe(
      {
        next: (data:any) => {
         this.banks = data[0].banks;
         this.bankData=data
         console.log('this.banks' , this.banks)
         this.dataLength =this.banks.length
         console.log(' this.dataLength' ,  this.dataLength)
         this.loading = false; 
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }

  openModal(){
    const options={triggerName: TriggerNames.addBank , message: "Add Bank"}
   this.popupService.openModal(options.triggerName , options)
   .subscribe({
     next:(res)=>{
       console.log("res is",res)
     }
   })
 }

  onEdit(action,product?){
    const options={triggerName: TriggerNames.addBank , message: product , action:"edit"}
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
  //       data.action = 'Add Bank'
  //     }else if(action=='edit'){
  //       data.action = 'Edit Bank'
  //     }
  //     data.product = product;
      
  //     this.settingPopupService.openModal({addBank:true},data.action,data.product)
  //     .subscribe((result:any) => {
  //     if(result){
  //       // console.log("category created successfully",data);
  //       // this.getAllCategories()
  //     }
  //     })
  //   }



    // onDelete(category){
   
    //   if(confirm("Are you sure to delete this category?")){
    //  this.genericService.deleteSingle(apiType.Place, category._id).subscribe(
    //   {
    //     next: (data:any) => {
    //       alert('data Delete'+ data)
    //     },
    //     error: (error:any) => {
    //       console.log(error);
    //     }
    //   })
    // }
    // }  
}



