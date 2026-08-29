import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, OnlineOrderDone } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-online-order-done',
  templateUrl: './online-order-done.component.html',
  styleUrls: ['./online-order-done.component.scss']
})
export class OnlineOrderDoneComponent implements OnInit {

  apiEndpoint = apiType.onlineOrder;
  columns:any = OnlineOrderDone
  tableId = MenuIds.OnlineOrderDone;
  extraParams = {
    orderStatus: 'completed'
  };

  constructor() {}

  ngOnInit(): void {}
}
