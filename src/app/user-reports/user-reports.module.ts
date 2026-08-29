import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserReportsRoutingModule } from './user-reports-routing.module';
import { UserReportsHomeComponent } from './user-reports-home/user-reports-home.component';
import { UserPurchaseComponent } from './user-purchase/user-purchase.component';
import { UserInventoryComponent } from './user-inventory/user-inventory.component';
import { UserSalesComponent } from './user-sales/user-sales.component';
import { FormsModule } from '@angular/forms';
import { OutOfStockReportComponent } from './out-of-stock-report/out-of-stock-report.component';


@NgModule({
  declarations: [
    UserReportsHomeComponent,
    UserPurchaseComponent,
    UserInventoryComponent,
    UserSalesComponent,
    OutOfStockReportComponent
  ],
  imports: [
    CommonModule,
    UserReportsRoutingModule,
    FormsModule
  ]
})
export class UserReportsModule { }
