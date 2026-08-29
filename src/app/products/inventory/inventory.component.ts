
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import { LowerstockColumns, MenuIds, StockCoulumns } from 'src/app/shared/constant/columns';
import { InventoryCoulumns, MenuIds, StockCoulumns } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.scss']
})
export class InventoryComponent implements OnInit {
products:any =[];
apiEndpoint = apiType.inventory;
// LowerstockColumns = LowerstockColumns
columns:any = InventoryCoulumns
tableId = MenuIds.inventory
extraParams:any={}

constructor( private popupService:PopupService, private router:Router) { }

ngOnInit(): void {
}



addStock() {
  console.log('Adding stock...');
  this.popupService.openModal(TriggerNames.addInventory, 'Add Inventory')
  .subscribe({
    next:(data)=>{

    }
  })
  

}
reset(){
  this.apiEndpoint = apiType.aggrigateInventory
}

belowStock() {
  this.router.navigate(['product/low-stock']);
 
}


}