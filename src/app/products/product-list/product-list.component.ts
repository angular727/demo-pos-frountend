import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, ProductColumns } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { Role } from 'src/app/shared/constant/roles';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
 userRole:any;
  
  apiEndpoint = apiType.product;
 
  columns:any = ProductColumns
  tableId = MenuIds.productList
  extraParams:any={}
  options:any={showButton:true, buttonText:'Add Product',triggerName: TriggerNames.addProduct , message: 'Add Product'}
  constructor() { }
  ngOnInit(): void {
    
  }
}
