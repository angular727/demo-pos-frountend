import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-unit',
  templateUrl: './add-unit.component.html',
  styleUrls: ['./add-unit.component.scss']
})
export class AddUnitComponent implements OnInit {
  @Input() message;
  @Input() data;
  editdata:any
  dataId:any

  editMode=false;
  unitForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    console.log("first",this.data);
    this.editdata = this.data.message
    this.data = this.editdata
    console.log("this.data",this.data);
    
    this.initUnitForm()
    if(!this.data){
    this.addUnit()
    }
    if(this.data){

      // this.unitForm.patchValue(this.data);
      // this.unitForm.patchValue({
      //   name: this.data.name, // assuming name is a simple value
       
      // });
     
      this.patchUnits(this.data[0]?.units);
      this.editMode = true;
    }
  }
  initUnitForm() {
    this.unitForm = this.formBuilder.group({
      units: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchUnits(units: string[]) {
    const subcategoryFormArray = this.unitForm.get('units') as FormArray;
    units.forEach(subcategory => {
      subcategoryFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add units to FormArray
  addUnit() {
    const subcategoriesArray = this.unitForm.get('units') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove units from FormArray
  removesubcategories(index: number) {
    const subcategoriesArray = this.unitForm.get('units') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.unitForm.get('parentCategory').reset(); 
  }



  onSubmit(): void {
    if(this.editMode){

      this.genericService.updateById(apiType.unit, this.unitForm.value,this.data[0]?._id).subscribe(

      {
              next: (data:any) => {
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update Unit Successfully')
                this.unitForm.reset();
         
   
              },
              error: (error:any) => {
                console.log("error",error);
          this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.unit, this.unitForm.value).subscribe(
      { 
        next: (data:any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add Unit Successfully')
          this.popupService.openModal({error:true},'Invalid Data')

          this.unitForm.reset();
         
   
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
