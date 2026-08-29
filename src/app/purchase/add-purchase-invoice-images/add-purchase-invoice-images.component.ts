import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-purchase-invoice-images',
  templateUrl: './add-purchase-invoice-images.component.html',
  styleUrls: ['./add-purchase-invoice-images.component.scss']
})
export class AddPurchaseInvoiceImagesComponent implements OnInit {

  invoiceForm: FormGroup;
  @Input() data;
  dataId:any
  @Input() message;
  editMode: boolean = false;
  productImages:any = [];
  constructor(private fb: FormBuilder , public ngbActiveModal: NgbActiveModal, 
    private genericService: GenericService , private popupService:PopupService) {
  }
  ngOnInit(): void {
    console.log("data...........1",this.data.message)
    this.data= this.data.message
    this.invoiceForm = this.fb.group({
      invoiceNo: ['', [Validators.required]],
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.maxLength(500)]],
      images: [null, [Validators.required]]
    });

    if(this.data){
      this.editMode = true;
      this.dataId = this.data._id
      console.log('this.dataId' , this.dataId)
     
        this.invoiceForm.patchValue(this.data);
  
        this.productImages = this.data.images;
        // console.log('patchValue' , this.inputData)
      }
  }

  onSubmit() {
    if (this.invoiceForm.valid) {
      console.log('Form Values:', this.invoiceForm.value);

  if(this.dataId){
    this.genericService.updateById(apiType.invoicerecord, this.invoiceForm.value, this.dataId).subscribe({
      next: (data) => {
        this.ngbActiveModal.close(data);
        this.popupService.openModal({success:true},'Update  Invoice Successfully')
      },
      error: (error) => {
        console.error('Error saving data:', error);
      }
  })
    }else{
      this.genericService.create(apiType.invoicerecord, this.invoiceForm.value).subscribe({
        next: (data) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add  Invoice Successfully')
        },
        error: (error) => {
          console.error('Error saving data:', error);
        }
      })
    } 
    }
  }




  // onSubmit(): void {
  //   console.log("this.data._id,",this.data._id,)
  //   if(this.editMode){

  //     this.genericService.updateById(apiType.invoicerecord, this.invoiceForm.value,this.data._id,).subscribe(

  //     {
  //             next: (data:any) => {
  //            this.popupService.openModal({success:true},'Update  Invoice Record Successfully')
  //               this.ngbActiveModal.close({update:true,data:data});
  //               this.invoiceForm.reset();
  //             },
  //             error: (error:any) => {
  //               console.log("error",error);
  //               this.popupService.openModal({error:true},'Invalid Data')
  //             }
  //           })
  //   }else{
  //   this.genericService.create(apiType.invoicerecord,this.invoiceForm.value).subscribe(
  //     {
  //       next: (data:any) => {
  //         this.popupService.openModal({success:true},'Add Invoice Record Successfully')
  //         this.ngbActiveModal.close(data);
  //         this.invoiceForm.reset();
  //       },
  //       error: (error:any) => {
  //         console.log("error",error);
  //         this.popupService.openModal({error:true},'Invalid Data')
  //       }
  //     })
  //     }
  //   }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input?.files?.length) {
      const file = input.files[0];
      this.invoiceForm.patchValue({ image: file });
      console.log('Selected File:', file);
    }
  }


  closeModal(){
    this.ngbActiveModal.dismiss('Cross Click')
  }
// ................Image Code...................
imageLoading: boolean = false
disableButton:boolean = false
onImageUpload(url){
  // console.log("image upload inside product", url);
  this.invoiceForm.patchValue({
    images: url
    
  });
  this.disableButton= true
}

onLoading(loading){
  this.imageLoading = loading



}
}

