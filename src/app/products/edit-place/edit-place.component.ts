import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { LOCATIONS } from 'src/app/shared/constant/stock-locations';
import { locationQuantityValidator } from './add-location.validator';
interface LocationStock {
  name: string;

  quantity: number;
}
@Component({
  selector: 'app-edit-place',
  templateUrl: './edit-place.component.html',
  styleUrls: ['./edit-place.component.scss']
})
export class EditPlaceComponent implements OnInit {
  @Input() message;
  @Input() data;
  locationForm: FormGroup;
  totalInventory = 0; // Initial total stock (86 + 86)
  error = '';

  loading = false;

  availableLocations = LOCATIONS;

  editMode=false;
  editForm: FormGroup;
  places:any
  productStock:any

  showForm:boolean = false
  constructor(private fb: FormBuilder,  public ngbActiveModal: NgbActiveModal , private genericService: GenericService , 
    private popupService:PopupService) { }
  locationData:any
  ngOnInit(): void {
    
    this.productStock = this.data
    console.log('productStock' ,this.productStock )
    this.locationData = this.data?.locations;
    this.totalInventory = this.data?.totalInventory
    console.log('locationData' ,this.locationData )
  
    this.initForm()
    this.patchValues()
   
  
  }

   initForm() {
    this.locationForm = this.fb.group({
      locations: this.fb.array([]),
    });
  }

  patchValues() {
    if (this.locationData) {
      this.locationData.forEach((location: LocationStock) => {
        this.addLocation(location);
      });
    }
  }


  getLocations(): FormArray {
    return this.locationForm?.get('locations') as FormArray;
  }

   // ..location
   createLocation(location): FormGroup {
    return this.fb.group({
      name: [ location?.name, Validators.required],
      quantity: [location?.quantity, [Validators.required, Validators.min(0)]]
    });
  }
 // Update your addLocation method to revalidate
addLocation(location={name:'',quantity:0}): void {
  const locationsArray = this.getLocations()

  locationsArray.push(this.createLocation(location));
  
  locationsArray.updateValueAndValidity();
}


  removeLocation(locationIndex: number): void {
    const locationsArray = this.getLocations();
    locationsArray.removeAt(locationIndex);
  }


  onQuantityChange(index: number) {
    this.validateTotalStock();
  }

   validateTotalStock() {
    const totalAllocated = this.getAllocatedStock();
    
    if (totalAllocated > this.totalInventory) {
      this.error = `Cannot allocate more than ${this.totalInventory} total units`;
      return false;
    }
    
    this.error = '';
    return true;
  }

// Add error handling in your component

  getAllocatedStock(): number {
    if (!this.locationForm) return 0;
    
    return this.getLocations().controls
      .reduce((sum, control) => sum + (+control.get('quantity')?.value || 0), 0);
  }

  getRemainingStock(): number {
    return this.totalInventory - this.getAllocatedStock();
  }

  isFieldInvalid(group: any, fieldName: string): boolean {
    const field = group.get(fieldName);
    return field.invalid && (field.dirty || field.touched);
  }

  // Add this method if you need to submit the form
  onSubmit() {

    console.log("locationForm ", this.locationForm.value);
    
    if (this.locationForm.valid && this.validateTotalStock()) {
     
      const locations = this.locationForm.value.locations;
      console.log("locationIs ", locations);
      
           this.genericService.updateById(apiType.inventory, { locations: locations }, this.data._id,).subscribe(

      {
              next: (data:any) => {
                this.popupService.openModal({success:true},'Update  Successfully')
                this.ngbActiveModal.close({update:true,data:data});
              
            // Reset the form after submission
            this.locationForm.reset();
              },
              error: (error:any) => {
                console.log("error",error);
                this.popupService.openModal({error:true},'Invalid Data')
              }
            })
    }else{

    }
    
  }


//  getAll(){
//   this.loading = true;
//   this.genericService.getAll(apiType.name).subscribe((res:any)=>{
//          this.places = res[0].places;
   
//          this.initializeLocations();
//          this.loading = false;
//         console.log("this.places ", this.places);

//   })

//   }
  private initializeLocations() {
    if (!this.locationForm) return;

    // Clear existing locations
    while (this.getLocations().length) {
      this.getLocations().removeAt(0);
    }

    // Add initial locations
    const initialLocations: LocationStock[] = this.locationData || [];
    // Only add initial locations if they exist in the places array
    initialLocations.forEach(locations => {
      if (this.places.some(p => p === locations.name)) {
        this.addLocation(locations);
      }
    });

    // If no locations were added, add one empty locations
    if (this.getLocations().length === 0) {
      this.addLocation();
    }
  }
 
    


    closeModal(){
      this.ngbActiveModal.dismiss('Cross Close')
    }
 
  

  }
     
