import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductHomeComponent } from './product-home/product-home.component';
import { ProductListComponent } from './product-list/product-list.component';
import { StockComponent } from './stock/stock.component';
import { LowStockComponent } from './low-stock/low-stock.component';
import { InventoryComponent } from './inventory/inventory.component';
import { ProductBarcodeComponent } from './product-barcode/product-barcode.component';
import { StockLocationComponent } from './stock-location/stock-location.component';
import { InventoryValuationStockComponent } from './inventory-valuation-stock/inventory-valuation-stock.component';
import { OutOfStockComponent } from './out-of-stock/out-of-stock.component';


const routes: Routes = [
  {  path: '', component: ProductHomeComponent,

 children: [
  { path: 'list', component: ProductListComponent},

  { path: 'inventory', component: InventoryComponent},
  { path: 'low-stock', component: LowStockComponent},
  {path: 'barcode', component: ProductBarcodeComponent},
  {path: 'stock=location', component: StockLocationComponent},
  { path: 'stock', component: StockComponent},
  { path: 'stock_Valuation_Report', component: InventoryValuationStockComponent},
  { path: 'outOfStock', component: OutOfStockComponent}

 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
