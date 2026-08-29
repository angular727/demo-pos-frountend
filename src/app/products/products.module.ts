import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductsRoutingModule } from './products-routing.module';
import { ProductHomeComponent } from './product-home/product-home.component';
import { ProductListComponent } from './product-list/product-list.component';
import { SharedModule } from '../shared/shared.module';
import { StockComponent } from './stock/stock.component';
import { AddProductComponent } from './add-product/add-product.component';
import { LowStockComponent } from './low-stock/low-stock.component';
import { EditPlaceComponent } from './edit-place/edit-place.component';
import { InventoryComponent } from './inventory/inventory.component';
import { StockAdjustmentComponent } from './stock-adjustment/stock-adjustment.component';
import { AddInventoryComponent } from './add-inventory/add-inventory.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ProductBarcodeComponent } from './product-barcode/product-barcode.component';
import { StockLocationComponent } from './stock-location/stock-location.component';
// import { ZXingScannerModule } from '@zxing/ngx-scanner';

import { NgxBarcodeModule } from 'ngx-barcode';
import { InventoryValuationStockComponent } from './inventory-valuation-stock/inventory-valuation-stock.component';
import { OutOfStockComponent } from './out-of-stock/out-of-stock.component';


@NgModule({
  declarations: [
    ProductHomeComponent,
    ProductListComponent,
    StockComponent,
    AddProductComponent,
    LowStockComponent,
    EditPlaceComponent,
    InventoryComponent,
    StockAdjustmentComponent,
    AddInventoryComponent,
    ProductBarcodeComponent,
    StockLocationComponent,
    InventoryValuationStockComponent,
    OutOfStockComponent,
    
  ],
  imports: [
    CommonModule,
    SharedModule,
    ProductsRoutingModule,
    MatDatepickerModule,
    MatNativeDateModule,  // This is essential for the datepicker to work
    MatInputModule,
    MatFormFieldModule,
      //  ZXingScannerModule,  // For scanning
       NgxBarcodeModule,
       
  ]
})
export class ProductsModule { }
