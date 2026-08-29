import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-place',
  templateUrl: './add-place.component.html',
  styleUrls: ['./add-place.component.scss']
})
export class AddPlaceComponent implements OnInit {
  @Input() message;
  @Input() data;
  editdata:any
  dataId:any

  editMode=false;
  placeForm: FormGroup;

  showNewParentCategory: boolean = false;

  constructor(private formBuilder: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
  console.log("first",this.data);
  this.editdata = this.data.message
  this.data = this.editdata
  console.log("this.editdata",this.editdata);

    this.initplacesForm()
    if(!this.data){
    this.addUnit()
    }
    if(this.data){

    
     
      this.patchPlaces(this.data[0]?.places);
      this.editMode = true;
    }
  }
  initplacesForm() {
    this.placeForm = this.formBuilder.group({
      places: this.formBuilder.array([]) // Initialize as FormArray
    });
  }
  patchPlaces(places: string[]) {
    const subcategoryFormArray = this.placeForm.get('places') as FormArray;
    places.forEach(subcategory => {
      subcategoryFormArray.push(this.formBuilder.control(subcategory));
    });
  }
  // Add places to FormArray
  addUnit() {
    const subcategoriesArray = this.placeForm.get('places') as FormArray; // Type assertion
    subcategoriesArray.push(this.formBuilder.control('')); // Push a new FormControl to the FormArray
  }

  // Remove places from FormArray
  removesubcategories(index: number) {
    const subcategoriesArray = this.placeForm.get('places') as FormArray; // Type assertion
    subcategoriesArray.removeAt(index); // Remove FormControl at the specified index
  }






  showNewParentCategoryInput(): void {
    this.showNewParentCategory = true;
    this.placeForm.get('parentCategory').reset(); 
  }



  onSubmit(): void {
    console.log('place' , this.placeForm.value)
    if(this.editMode){

      this.genericService.updateById(apiType.place, this.placeForm.value,this.data[0]?._id).subscribe(

      {
              next: (data:any) => {
                this.ngbActiveModal.close({update:true,data:data});
                this.popupService.openModal({success:true},'Update Unit Successfully')
                this.placeForm.reset();
         
   
              },
              error: (error:any) => {
                console.log("error",error);
          this.popupService.openModal({error:true},'Invalid Data')

              }
            })
    }else{


    this.genericService.create(apiType.place, this.placeForm.value).subscribe(
      { 
        next: (data:any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({success:true},'Add Unit Successfully')
          this.popupService.openModal({error:true},'Invalid Data')

          this.placeForm.reset();
         
   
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




