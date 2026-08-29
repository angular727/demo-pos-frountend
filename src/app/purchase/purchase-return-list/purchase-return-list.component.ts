import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, ProductColumns, PurchaseList, PurchaseReturnList } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-purchase-return-list',
  templateUrl: './purchase-return-list.component.html',
  styleUrls: ['./purchase-return-list.component.scss']
})
export class PurchaseReturnListComponent implements OnInit {
  apiEndpoint = apiType.purchaseReturn;
 
  columns:any = PurchaseReturnList
  tableId = MenuIds.purchaseReturnList
  extraParams:any={}
  constructor() { }

  ngOnInit(): void {
  }

}
