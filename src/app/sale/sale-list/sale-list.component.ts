import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, SaleList } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-sale-list',
  templateUrl: './sale-list.component.html',
  styleUrls: ['./sale-list.component.scss']
})
export class SaleListComponent implements OnInit {

  apiEndpoint = apiType.sale;
   
    columns:any = SaleList
    tableId = MenuIds.saleList
    extraParams:any={}
    options:any={getLocalData:true}
    // options:any={showButton:true, buttonText:'Add Customer',triggerName: TriggerNames.addCustomer , message: 'Add Customer'}
    constructor() { }
  
    ngOnInit(): void {
    }
 
 }

