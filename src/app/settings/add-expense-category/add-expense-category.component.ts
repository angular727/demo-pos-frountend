import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-expense-category',
  templateUrl: './add-expense-category.component.html',
  styleUrls: ['./add-expense-category.component.scss']
})
export class AddExpenseCategoryComponent implements OnInit {

  @Input() message;
  @Input() data;
  eidtdata:any;
  editMode=false;
  categoryForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    this.eidtdata = this.data.message
    this.data = this.eidtdata
    
    this.initCategoryForm()

    if(this.data._id){
    //  console.log(this.data._id)
      this.categoryForm.patchValue({
        name: this.data.name, 
       
      });
     
      this.editMode = true;
    }
  }
  initCategoryForm() {
    this.categoryForm = this.formBuilder.group({
      name: [''], 
      subcategories: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  // patchSubcategories(subcategories: string[]) {
  //   const subcategoryFormArray = this.categoryForm.get('subcategories') as FormArray;
  //   subcategories.forEach(subcategory => {
  //     subcategoryFormArray.push(this.formBuilder.control(subcategory));
  //   });
  // }
  // // Add subcategories to FormArray
  // addsubcategories() {
  //   const subcategoriesArray = this.categoryForm.get('subcategories') as FormArray; // Type assertion
  //   subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  // }

  // // Remove subcategories from FormArray
  // removesubcategories(index: number) {
  //   const subcategoriesArray = this.categoryForm.get('subcategories') as FormArray; // Type assertion
  //   subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  // }






  // showNewParentCategoryInput(): void {
  //   this.showNewParentCategory = true;
  //   this.categoryForm.get('parentCategory').reset(); // Reset the parent category
  // }

  onSubmit(): void {
    if(this.editMode){
         console.log('this.data._id',this.data._id)
      this.genericService.updateById(apiType.expensecategory, this.categoryForm.value,this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.popupService.openModal({success:true},'Update Expense Category  Successfully')
                this.ngbActiveModal.close({update:true,data:data});
                this.categoryForm.reset();
                this.showNewParentCategory = false; 
        
            this.categoryForm.reset();
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')
              }
            })
    }else{

     console.log('no Id')
    this.genericService.create(apiType.expensecategory,this.categoryForm.value).subscribe(
      {
        next: (data:any) => {
          this.popupService.openModal({success:true},'Add Expense Category Successfully')
          this.ngbActiveModal.close(data);
          this.categoryForm.reset();
          this.showNewParentCategory = false; 
   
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





