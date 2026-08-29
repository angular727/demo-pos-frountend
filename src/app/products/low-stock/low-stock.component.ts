import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { lowStockColumns, MenuIds, StockCoulumns } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-low-stock',
  templateUrl: './low-stock.component.html',
  styleUrls: ['./low-stock.component.scss']
})
export class LowStockComponent implements OnInit {

 products:any =[];

apiEndpoint =apiType.inventory + '/' + apiType.lowStock
 // LowerstockColumns = LowerstockColumns
 columns:any = lowStockColumns
 tableId = MenuIds.lowStock
 extraParams:any={}
 
 constructor() { }
 
 ngOnInit(): void {
 }

}