import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrls: ['./add-category.component.scss']
})
export class AddCategoryComponent implements OnInit {
  @Input() message;
  @Input() data;
  editdata:any
  editMode=false;
  categoryForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    this.editdata = this.data.message
    this.data = this.editdata
    this.initCategoryForm()
    // console.log("init edit category ", this.data);
    if(this.data){

      // this.categoryForm.patchValue(this.data);
      this.categoryForm.patchValue({
        name: this.data.name, // assuming name is a simple value
       
      });
     
      this.patchSubcategories(this.data.subcategories);
      this.editMode = true;
    }
  }
  initCategoryForm() {
    this.categoryForm = this.formBuilder.group({
      name: [''], 
      subcategories: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchSubcategories(subcategories: string[]) {
    const subcategoryFormArray = this.categoryForm.get('subcategories') as FormArray;
    subcategories.forEach(subcategory => {
      subcategoryFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add subcategories to FormArray
  addsubcategories() {
    const subcategoriesArray = this.categoryForm.get('subcategories') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove subcategories from FormArray
  removesubcategories(index: number) {
    const subcategoriesArray = this.categoryForm.get('subcategories') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.categoryForm.get('parentCategory').reset(); // Reset the parent category
  }

  onSubmit(): void {
    // Process the form submission here (e.g., add the new category to the category list)
    if(this.editMode){

      this.genericService.updateById(apiType.category, this.categoryForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.popupService.openModal({success:true},'Update Category Successfully')
                this.ngbActiveModal.close({update:true,data:data});
                this.categoryForm.reset();
                this.showNewParentCategory = false; // Reset the visibility of the input field
            // Reset the form after submission
            this.categoryForm.reset();
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')
              }
            })
    }else{


    this.genericService.create(apiType.category,this.categoryForm.value).subscribe(
      {
        next: (data:any) => {
          this.popupService.openModal({success:true},'Add Category Successfully')
          this.ngbActiveModal.close(data);
          this.categoryForm.reset();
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


