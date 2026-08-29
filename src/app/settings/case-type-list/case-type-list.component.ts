import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-case-type-list',
  templateUrl: './case-type-list.component.html',
  styleUrls: ['./case-type-list.component.scss']
})
export class CaseTypeListComponent implements OnInit {
  dataLength = -1;
  caseType:any
  caseData:any
  loading:boolean=true
  constructor( private genericService:GenericService , private popupService:PopupService) { }


  ngOnInit(): void {
    this.getAllCase()
  }

  getAllCase(){
    this.genericService.getAll(apiType.case).subscribe(
      {
        next: (data:any) => {
         this.caseType = data[0].cases;
         this.caseData=data
         this.dataLength =this.caseData.length
         console.log(' this.dataLength' ,  this.dataLength)
         this.loading = false; 
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }


    openModal(){
     const options={triggerName: TriggerNames.addCaseType , message: "Add Case Type"}
    this.popupService.openModal(options.triggerName , options)
    .subscribe({
      next:(res)=>{
        console.log("res is",res)
      }
    })
  }
  onEdit(action,product?){
    const options={triggerName: TriggerNames.addCaseType , message: product , action:"edit"}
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
  //       data.action = 'Add Case Type'
  //     }else if(action=='edit'){
  //       data.action = 'Edit Case Type'
  //     }
  //     data.product = product;
      
  //     this.settingPopupService.openModal({addCase:true},data.action,data.product)
  //     .subscribe((result:any) => {
  //     if(result){
  //       // console.log("category created successfully",data);
  //       // this.getAllCategories()
  //     }
  //     })
  //   }



    // onDelete(category){
   
    //   if(confirm("Are you sure to delete this category?")){
    //  this.genericService.deleteSingle(apiType.case, category._id).subscribe(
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

