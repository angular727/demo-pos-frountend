import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-case-type',
  templateUrl: './add-case-type.component.html',
  styleUrls: ['./add-case-type.component.scss']
})
export class AddCaseTypeComponent implements OnInit {

  @Input() message;
  @Input() data;
  editdata:any
  dataId:any

  editMode=false;
  caseForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
   this.editdata = this.data.message
   this.data = this.editdata
    this.initcaseForm()
    if(!this.data){
    this.addUnit()
    }
    if(this.data){

      // this.caseForm.patchValue(this.data);
      // this.caseForm.patchValue({
      //   name: this.data.name, // assuming name is a simple value
       
      // });
     
      this.patchcases(this.data[0]?.cases);
      this.editMode = true;
    }
  }
  initcaseForm() {
    this.caseForm = this.formBuilder.group({
      cases: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchcases(cases: string[]) {
    const subcategoryFormArray = this.caseForm.get('cases') as FormArray;
    cases.forEach(subcategory => {
      subcategoryFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add cases to FormArray
  addUnit() {
    const subcategoriesArray = this.caseForm.get('cases') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove cases from FormArray
  removesubcategories(index: number) {
    const subcategoriesArray = this.caseForm.get('cases') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.caseForm.get('parentCategory').reset(); 
  }



  onSubmit(): void {
    console.log('case' , this.caseForm.value)
    if(this.editMode){

      this.genericService.updateById(apiType.case, this.caseForm.value,this.data[0]?._id).subscribe(

      {
              next: (data:any) => {
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update Unit Successfully')
                this.caseForm.reset();
         
   
              },
              error: (error:any) => {
                console.log("error",error);
          this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.case, this.caseForm.value).subscribe(
      { 
        next: (data:any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add Unit Successfully')
          this.popupService.openModal({error:true},'Invalid Data')

          this.caseForm.reset();
         
   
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


    // ............................................Test Form..........................
  //   caseForm:any
  //    createCaseForm(){
  //     this.caseForm = this.formBuilder.group({
  //     case: this.formBuilder.array([this.initCase()]) 
  //     });
  //    }
  //    initCase() {
  //     return this.formBuilder.control('');
  //   }
  //    addCase() {
  //     const caseArray = this.caseForm.get('case') as FormArray; 
  //     caseArray.push(this.formBuilder.control('')); 
  //   }
  //   removesCase(index: number) {
  //     const caseArray = this.caseForm.get('case') as FormArray; 
  //     caseArray.removeAt(index); 
  //   }

  //   submit(){
  //     console.log('caseForm' , this.caseForm)
  //   }
  // }

