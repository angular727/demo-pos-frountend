import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-customer-type-list',
  templateUrl: './customer-type-list.component.html',
  styleUrls: ['./customer-type-list.component.scss']
})
export class CustomerTypeListComponent implements OnInit {

  constructor(private genericService:GenericService , private popupService:PopupService) { }
  types:string[] =[];
  dataLength:any
  typesData:any
  loading: boolean = true;
  ngOnInit(): void {
    this.getAllCustomerTypes()
  }
  getAllCustomerTypes(){
    this.genericService.getAll(apiType.customerType).subscribe(
      {
        next: (data:any) => {
          this.typesData = data
         this.types = data[0].types;
         this.dataLength =  this.types.length
         this.loading = false;
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }
  onBtnClick(action,product?){
    let data:any = {}
      if(action=='add'){
        data.action = 'Add Type'
      }else if(action=='edit'){
        data.action = 'Edit Type'
      }
      data.product = product;
      
      // this.settingPopupService.openModal({addCustomerType:true},data.action,data.product)
      // .subscribe((result:any) => {
      // if(result){
  
      // }
      // })
    }

     openModal(){
       const options={triggerName: TriggerNames.addCustomerType , message: "Add Customer Type"}
      this.popupService.openModal(options.triggerName , options)
      .subscribe({
        next:(res)=>{
          console.log("res is",res)
        }
      })
    }

    onEdit(action,product?){
      const options={triggerName: TriggerNames.addCustomerType , message: product , action:"edit"}
     this.popupService.openModal(options.triggerName , options)
     .subscribe({
       next:(res)=>{
         console.log("res is",res)
       }
     })
   }
// .....................................

    // onDelete(customer){
   
    //   if(confirm("Are you sure to delete this category?")){
    //  this.genericService.deleteSingle(apiType.customerType,customer._id).subscribe(
    //   {
    //     next: (data:any) => {
    //     alert('data Delete ')
    //     },
    //     error: (error:any) => {
    //       console.log(error);
    //     }
    //   })
    // }
    // } 
  }

