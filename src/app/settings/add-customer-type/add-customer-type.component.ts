import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-customer-type',
  templateUrl: './add-customer-type.component.html',
  styleUrls: ['./add-customer-type.component.scss']
})
export class AddCustomerTypeComponent implements OnInit {

  @Input() message;
  @Input() data;
  editdata:any
  editMode=false;
  cutomerTypeForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    this.editdata=this.data.message
    this.data = this.editdata
    this.initTypeForm()
    // console.log("init edit typesData ", this.data);
    if(!this.data){
      this.addType()
    }
  
    if(this.data){

      // this.cutomerTypeForm.patchValue(this.data);
      // this.cutomerTypeForm.patchValue({
      //   name: this.data.name, // assuming name is a simple value
       
      // });
     
      this.patchType(this.data[0].types);
      this.editMode = true;
    }
  }
  initTypeForm() {
    this.cutomerTypeForm = this.formBuilder.group({
      types: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchType(types: string[]) {
    const customerTypeFormArray = this.cutomerTypeForm.get('types') as FormArray;
    types.forEach(subcategory => {
      customerTypeFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add types to FormArray
  addType() {
    const subcategoriesArray = this.cutomerTypeForm.get('types') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove types from FormArray
  removeType(index: number) {
    const subcategoriesArray = this.cutomerTypeForm.get('types') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.cutomerTypeForm.get('parentCategory').reset(); // Reset the parent category
  }

  onSubmit(): void {
    // Process the form submission here (e.g., add the new category to the category list)
    // console.log("customerType form value",this.cutomerTypeForm.value);
    if(this.editMode){

      this.genericService.updateById(apiType.customerType, this.cutomerTypeForm.value,this.data[0]?._id).subscribe(

      {
              next: (data:any) => {
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update CustomerType Successfully')
                this.cutomerTypeForm.reset();
                this.showNewParentCategory = false; // Reset the visibility of the input field
            // Reset the form after submission
            this.cutomerTypeForm.reset();
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.customerType,this.cutomerTypeForm.value).subscribe(
      {
        next: (data:any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add CustomerType Successfully')
          this.cutomerTypeForm.reset();
          this.showNewParentCategory = false; // Reset the visibility of the input field
   
        },
        error: (error:any) => {
          console.log("error",error);
          this.popupService.openModal({error:true},'Invalid Data')

        }
      })
      }
    }

    closeModal(){
      this.ngbActiveModal.dismiss('Cross Close')
    }
  }
