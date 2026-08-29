import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-purchase-invoice-images',
  templateUrl: './purchase-invoice-images.component.html',
  styleUrls: ['./purchase-invoice-images.component.scss']
})
export class PurchaseInvoiceImagesComponent implements OnInit {

  constructor(private fb: FormBuilder, private genericService: GenericService, private router: Router, private popupService: PopupService, private route: ActivatedRoute) { }
  invoiceRecord:any = []
  ngOnInit(): void {

    this.genericService.getAll( apiType.invoicerecord ).subscribe((res:any) => {
      if(res){
        console.log("res",res);
        this.invoiceRecord = res
      }
     });
  }


  openModal(){
   const options:any={showButton:true, buttonText:'Add Invoice Image',triggerName: TriggerNames.addInvoiceImg , message: 'Add Invoice Image'}
    this.popupService.openModal(options.triggerName , options)
    .subscribe({
      next:(res)=>{
        console.log("res is",res)
      }
    })
    }


    onEdit(record:any){
      console.log("record",record);
      const options:any={triggerName: TriggerNames.addInvoiceImg , message:record}
       this.popupService.openModal(options.triggerName , options)
       .subscribe({
         next:(res)=>{
           console.log("res is",res)
         }
       })
       }


    // onEdit(){
    //   const data = {
    //     title: 'Edit Invoice',
    //     descrptiom: 'Edit Invoice',
    //     images: 'images',
        
    //   }
    //   // console.log("edit data",data);
    //   this.popupService.openModal({uploadInvoice:true},'edit',data)
    //   .subscribe((result:any) => {
    //   if(result){
    //     console.log("category created successfully",result);
    //   }
    //   })

    // }

    onBtnClick(record){
      let data:any = {}
      data.action = 'edit'
      data.product=  record
        // if(action=='add'){
        //   data.action = 'Add Unit'
        // }else if(action=='edit'){
        //   data.action = 'Edit Unit'
        // }
        // data.product = product;
        
        this.popupService.openModal({uploadInvoice:true},data.action,data.product)
        .subscribe((result:any) => {
        if(result){
          // console.log("category created successfully",data);
          // this.getAllCategories()
        }
        })
      }


      onDelete(record){
        console.log("delete",record._id);
        this.genericService.deleteSingle(apiType.invoicerecord,record._id).subscribe((res:any) => {
          if(res){
            console.log("deleted success",res);
            this.invoiceRecord = this.invoiceRecord.filter((item) => item.id != record.id);
          }
         });
      }


     private imagePreviewSubscription?: Subscription;
    openImagePreview(imageObject: any) {
      // Create a copy of the image object to avoid mutations
      const imageData = { src: imageObject };
      
      this.imagePreviewSubscription = this.popupService
        .openModal(TriggerNames.image, imageData)
        .subscribe({
          next: (result: any) => {
            if (result) {
              
            }
          },
          error: (error) => {
            console.error('Preview error:', error);
          }
        });
    }
    ngOnDestroy() {
      if (this.imagePreviewSubscription) {
        this.imagePreviewSubscription.unsubscribe();
      }
    }
}

