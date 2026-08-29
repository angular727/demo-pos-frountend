import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, Suppliers } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-supplier-list',
  templateUrl: './supplier-list.component.html',
  styleUrls: ['./supplier-list.component.scss']
})
export class SupplierListComponent implements OnInit {

 apiEndpoint = apiType.supplier;
  
   columns:any = Suppliers
   tableId = MenuIds.suppliers
   extraParams:any={}
      options:any={showButton:true, buttonText:'Add Supplier',triggerName: TriggerNames.addSupplier , message: 'Add Supplier'}
   constructor() { }
 
   ngOnInit(): void {
   }

}
