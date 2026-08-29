import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-shipping',
  templateUrl: './add-shipping.component.html',
  styleUrls: ['./add-shipping.component.scss']
})
export class AddShippingComponent implements OnInit {

  courierForm: FormGroup; 
  @Input() message;
  @Input() data;
  @Input() options;
  editMode: boolean = false;
  constructor(private formBuilder: FormBuilder, public ngbActiveModal: NgbActiveModal, private genericService: GenericService, private popupService: PopupService) { }

  ngOnInit(): void {
    console.log('options' , this.options)
    this.getAllSale();
    this.courierForm = this.formBuilder.group({
      trackingNo: ['', Validators.required],
      shipingCompany: ['', Validators.required],
      // saleRef: ['', Validators.required],
      orderNo: ['', Validators.required],
      c_Name: ['', Validators.required],
      estimatedCharges: ['', Validators.required],
      detail: ['', Validators.required],
      status: [''],
    });
    if(this.data){
      this.editMode = true;
        this.courierForm.patchValue(this.data);
  
      }
  }


  onSubmit(): void {
  
    if(this.editMode){

      this.genericService.updateById(apiType.shipping, this.courierForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.courierForm.reset();
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update courier Successfully')
             
      
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.shipping,this.courierForm.value).subscribe(
      {
        next: (data:any) => {
          this.courierForm.reset();
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add courier Successfully')
         
       
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
      }
    }

  // Method to handle image upload
  // onImageUpload(url): void {
  //   console.log('Image upload inside Courier', url);
  //   this.courierForm.patchValue({
  //     images: url
  //   });
  // }
  closeModal(){
    this.ngbActiveModal.dismiss('Close Click')
  }


  saleList:any
getAllSale(){
  // this.genericService.getAll(apiType.sale).subscribe((data:any)=>{
  //      console.log('data' , data)
  //      this.saleList = data
  // })
    
}




// ...........................................................................................





// options = [];
previousSale:any
selectedName:any
onProductSelect(selectedSale: any): void {
  this.genericService.getAllWithQuery(apiType.sale, { orderNo: selectedSale.orderNo })
    .subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.selectedName = data[0]; 
          console.log('data:', this.selectedName);
          if (this.selectedName.customerRef && this.selectedName.customerRef.name) {
            console.log('Customer Name:', this.selectedName.customerRef.name);

         
            this.courierForm.patchValue({
              c_Name: this.selectedName.customerRef.name,
              orderNo: selectedSale.orderNo, 
            });
          }
        } else {
          this.previousSale = [];
        }
      },
      error: (err) => {
        console.error('Error:', err);
      },
    });
}

onSearch(search: any, orderNo?:any): void {

  let query:any = { };
  let previousSale:any = { };
  let searchTerm = search.term;
  // console.log('searchTerm:', searchTerm);
  if (searchTerm.trim() !== '') {
    if(orderNo){
      query.orderNo = searchTerm;
      previousSale.orderNo = searchTerm;
    }else{
      query.name = searchTerm;
      previousSale.orderNo = searchTerm;
    }
 
    this.genericService.getAllWithQuery(apiType.sale,query)
      .subscribe(
        results => {
          // console.log('results:', results);
          this.options = results;
        },
        error => {
          console.error('Error:', error);
        }
      );
  } else {
    this.options = []; // Clear options if search term is empty
  }
}


  
}

