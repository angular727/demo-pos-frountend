import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserReportsHomeComponent } from './user-reports-home/user-reports-home.component';
import { UserPurchaseComponent } from './user-purchase/user-purchase.component';
import { UserSalesComponent } from './user-sales/user-sales.component';
import { UserInventoryComponent } from './user-inventory/user-inventory.component';
import { OutOfStockReportComponent } from './out-of-stock-report/out-of-stock-report.component';

const routes: Routes = [
  {
    path: '',
    component: UserReportsHomeComponent,
    children: [
      { path: 'purchase-by-user', component: UserPurchaseComponent },
      { path: 'sales-by-user', component: UserSalesComponent },
      { path: 'inventory-by-user', component: UserInventoryComponent },
      { path: 'out-of-stock', component: OutOfStockReportComponent}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserReportsRoutingModule { }
