import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

interface Inventory {
  productName: string;
  batchNumber: string;
  totalInventory: number;
  location: string[];
  placeNo: string;
  place: string;
  inventoryAdjust: any; 
  _id: string
}
@Component({
  selector: 'app-stock-adjustment',
  templateUrl: './stock-adjustment.component.html',
  styleUrls: ['./stock-adjustment.component.scss']
})
export class StockAdjustmentComponent implements OnInit {
  @Input() data
  @Input() options
  adjustmentForm: FormGroup;
  inventory: Inventory;
  finalInventory
  adjustmentTypes = [
    { id: 'damage', name: 'Damage' },
    { id: 'loss', name: 'Loss' },
    { id: 'correction', name: 'Correction' },
    { id: 'return', name: 'Return to Supplier' },
    { id: 'Ilahi-Bakhsh', name: 'Ilahi-Bakhsh General Store' }
  ];

  constructor(private fb: FormBuilder, private genericService: GenericService,
     private ngbActiveModal: NgbActiveModal, private popupService: PopupService) {}

  ngOnInit() {
    this.initForm();
    this.loadInventories(); // You would typically load this from your service
    console.log("data inside stockadjust", this.data)
    this.inventory = this.data
    this.finalInventory = this.data.totalInventory
    this.adjustmentForm.patchValue(this.inventory)
  }

  initForm() {
    this.adjustmentForm = this.fb.group({
    
      adjustmentType: ['', Validators.required],
      quantity: ['', [Validators.required]],
      reason: ['', Validators.required],
  
      date: [new Date(), Validators.required]
    });

 
    this.adjustmentForm.get('quantity')?.valueChanges.subscribe(value => {
     
  
        this.finalInventory = this.calculateNewInventory(value)
        if(this.finalInventory<0){
          this.finalInventory = 0
          this.adjustmentForm.get('quantity')?.setValue(0,{onlySelf:true})
          alert("Inventory can't be negative")
        }
       
      
    });
  }

  loadInventories() {
   
  }

  onSubmit() {
    if (this.adjustmentForm.valid) {
     
      let postInventory:any
      const adjustmentData = this.adjustmentForm.value;
      console.log('adjustmentData:',!this.inventory?.inventoryAdjust);
      if(!this.inventory?.inventoryAdjust || this.inventory?.inventoryAdjust.length==0){
        
        this.inventory.inventoryAdjust = []
         this.inventory?.inventoryAdjust.push({...adjustmentData})
         console.log('this.inventory?.inventoryAdjust',this.inventory?.inventoryAdjust)
         postInventory = {totalInventory:this.finalInventory,inventoryAdjust: this.inventory?.inventoryAdjust}

      
      }else if(this.inventory?.inventoryAdjust.length>0){
        this.inventory?.inventoryAdjust.push({...adjustmentData})
        postInventory = {totalInventory:this.finalInventory,inventoryAdjust: this.inventory?.inventoryAdjust}

      }
       
      console.log('Stock adjustment:',postInventory);
      this.genericService.updateById(apiType.inventory,postInventory,this.inventory._id)
      .subscribe((data:any)=>{
        this.ngbActiveModal.close(data)
        console.log("stockUpdated ", data)
      })
   
      // Add your API call here to save the adjustment
      
    }
  }

  calculateNewInventory(quantity: number): number {
    console.log("value is ", quantity)
    const adjustmentType = this.adjustmentForm.get('adjustmentType').value;
    if (adjustmentType === 'correction') {
      console.log("quantity ", this.inventory.totalInventory - quantity)
      return this.inventory.totalInventory - quantity;
    } else {
      console.log("quantity ", this.inventory.totalInventory - Math.abs(quantity))
      // For damage, loss, return: always subtract from inventory
      return this.inventory.totalInventory - Math.abs(quantity);
    }
  }

  validateAdjustment(newInventoryLevel: number): boolean {
    return newInventoryLevel >= 0;
  }

  resetForm() {
    this.adjustmentForm.reset();
    this.adjustmentForm.patchValue({
      date: new Date()
    });
  }
}