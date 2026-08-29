import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-place-list',
  templateUrl: './place-list.component.html',
  styleUrls: ['./place-list.component.scss']
})
export class PlaceListComponent implements OnInit {
  dataLength = -1;
  places:any
  placeData:any
  loading:boolean=true
  constructor(private genericService:GenericService , private popupService:PopupService) { }


  ngOnInit(): void {
    this.getAllPlace()
  }

  getAllPlace(){
    this.genericService.getAll(apiType.place).subscribe(
      {
        next: (data:any) => {
         this.places = data[0].places;
         this.placeData=data
         this.dataLength =this.placeData.length
         console.log(' this.dataLength' ,  this.dataLength)
         this.loading = false; 
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }

     openModal(){
       const options={triggerName: TriggerNames.addPlace , message: "Add place"}
      this.popupService.openModal(options.triggerName , options)
      .subscribe({
        next:(res)=>{
          console.log("res is",res)
        }
      })
    }

    onEdit(action,product?){
      const options={triggerName: TriggerNames.addPlace , message: product , action:"edit"}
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
  //       data.action = 'Add Place Type'
  //     }else if(action=='edit'){
  //       data.action = 'Edit Place Type'
  //     }
  //     data.product = product;
      
  //     // this.settingPopupService.openModal({addPlace:true},data.action,data.product)
  //     // .subscribe((result:any) => {
  //     // if(result){
  //     //   // console.log("category created successfully",data);
  //     //   // this.getAllCategories()
  //     // }
  //     // })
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


