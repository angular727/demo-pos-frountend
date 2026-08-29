import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, ProductColumns, PurchaseList } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-purchase-list',
  templateUrl: './purchase-list.component.html',
  styleUrls: ['./purchase-list.component.scss']
})
export class PurchaseListComponent implements OnInit {
  
  apiEndpoint = apiType.purchase;
 
  columns:any = PurchaseList
  tableId = MenuIds.purchaseList
  extraParams:any={}
  
  constructor() { }

  ngOnInit(): void {
  }

}
