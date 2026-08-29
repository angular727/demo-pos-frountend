import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, OnlineOrder } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-online-order',
  templateUrl: './online-order.component.html',
  styleUrls: ['./online-order.component.scss']
})
export class OnlineOrderComponent implements OnInit {
 userRole:any;
  
  apiEndpoint = apiType.onlineOrder;
 
  columns:any = OnlineOrder
  tableId = MenuIds.onlineOrder
  extraParams = {
    orderStatus: 'none'
  };

  // options:any={showButton:true, buttonText:'Add Product',triggerName: TriggerNames.addProduct , message: 'Add Product'}
  constructor() { }
  ngOnInit(): void {
    
  }


}
