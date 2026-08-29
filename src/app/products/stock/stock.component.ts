

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import { LowerstockColumns, MenuIds, StockCoulumns } from 'src/app/shared/constant/columns';
import { InventoryCoulumns, MenuIds, StockCoulumns } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';


@Component({
selector: 'app-stock',
templateUrl: './stock.component.html',
styleUrls: ['./stock.component.scss']
})
export class StockComponent implements OnInit {
products:any =[];
apiEndpoint = apiType.aggrigateInventory;
// LowerstockColumns = LowerstockColumns
columns:any = InventoryCoulumns
// tableId = MenuIds.inventory
extraParams:any={}

constructor( private popupService:PopupService, private router:Router) { }

ngOnInit(): void {
}



addStock() {
  console.log('Adding stock...');
  this.router.navigate(['purchase/new-purchase']);
}
reset(){
  this.apiEndpoint = apiType.stock
}

belowStock() {
  this.router.navigate(['product/low-stock']);
 
}


}