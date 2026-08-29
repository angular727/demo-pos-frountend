import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-bank',
  templateUrl: './add-bank.component.html',
  styleUrls: ['./add-bank.component.scss']
})
export class AddBankComponent implements OnInit {
  @Input() message;
  @Input() data;
  editdata:any
  dataId:any

  editMode=false;
  bankForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    this.editdata = this.data.message
    this.data = this.editdata
    console.log("this.editdata",this.editdata);
    this.initbanksForm()
    if(!this.data){
    this.addUnit()
    }
    if(this.data){

      this.patchbanks(this.data[0]?.banks);
      this.editMode = true;
    }
  }
  initbanksForm() {
    this.bankForm = this.formBuilder.group({
      banks: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchbanks(banks: string[]) {
    const subcategoryFormArray = this.bankForm.get('banks') as FormArray;
    banks.forEach(subcategory => {
      subcategoryFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add banks to FormArray
  addUnit() {
    const subcategoriesArray = this.bankForm.get('banks') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove banks from FormArray
  removesubcategories(index: number) {
    const subcategoriesArray = this.bankForm.get('banks') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.bankForm.get('parentCategory').reset(); 
  }



  onSubmit(): void {
    console.log('place' , this.bankForm.value)
    if(this.editMode){

      this.genericService.updateById(apiType.bank, this.bankForm.value,this.data[0]?._id).subscribe(

      {
              next: (data:any) => {
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update Unit Successfully')
                this.bankForm.reset();
         
   
              },
              error: (error:any) => {
                console.log("error",error);
          this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.bank, this.bankForm.value).subscribe(
      { 
        next: (data:any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add Unit Successfully')
          this.popupService.openModal({error:true},'Invalid Data')

          this.bankForm.reset();
         
   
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

  



}
