import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import { Customers, MenuIds, } from 'src/app/shared/constant/columns';
import { Customers, MenuIds,} from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss']
})
export class CustomerListComponent implements OnInit {

 apiEndpoint = apiType.customer;
  
   columns:any = Customers
   tableId = MenuIds.customers
   extraParams:any={}
   options:any={showButton:true, buttonText:'Add Customer',triggerName: TriggerNames.addCustomer , message: 'Add Customer'}
   constructor() { }
 
   ngOnInit(): void {
   }

}
