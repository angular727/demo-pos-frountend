import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PurchaseHomeComponent } from './purchase-home/purchase-home.component';
import { AddPurchaseComponent } from './add-purchase/add-purchase.component';
import { PurchaseListComponent } from './purchase-list/purchase-list.component';
import { PurchaseInvoiceImagesComponent } from './purchase-invoice-images/purchase-invoice-images.component';
import { PurchaseReturnComponent } from './purchase-return/purchase-return.component';
import { PurchaseReturnListComponent } from './purchase-return-list/purchase-return-list.component';


const routes: Routes = [
  {  path: '', component: PurchaseHomeComponent,

 children: [
  { path: 'new-purchase', component: AddPurchaseComponent},
  { path: 'new-purchase/:id', component: AddPurchaseComponent},
  { path: 'return-purchase', component: PurchaseReturnComponent},

  { path: 'purchase-list', component: PurchaseListComponent},
  { path: 'purchaseInvoiceImg', component: PurchaseInvoiceImagesComponent},
  { path: 'purchase-return-list', component: PurchaseReturnListComponent},

  
 ]
}
]
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PurchaseRoutingModule { }
