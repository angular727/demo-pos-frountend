import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, Shipping } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-shipping',
  templateUrl: './shipping.component.html',
  styleUrls: ['./shipping.component.scss']
})
export class ShippingComponent implements OnInit {
 userRole:any;
  
  apiEndpoint = apiType.shipping;
 
  columns:any = Shipping
  tableId = MenuIds.shipping
  extraParams:any={}
  options:any={showButton:true, buttonText:'Add Shipping',triggerName: TriggerNames.addShipping , message: 'Add Shipping'}
  constructor() { }
  ngOnInit(): void {
    
  }
}
