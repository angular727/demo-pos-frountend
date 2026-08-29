import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ShippingHomeComponent } from './shipping-home/shipping-home.component';
import { ShippingComponent } from './shipping/shipping.component';
import { AddShippingComponent } from './add-shipping/add-shipping.component';
import { PrintReceiptComponent } from './print-receipt/print-receipt.component';
import { on } from 'events';
import { OnlineOrderComponent } from './online-order/online-order.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';

const routes: Routes = [
  {  path: '', component: ShippingHomeComponent,

 children: [
  { path: 'shipping', component: ShippingComponent},

  { path: 'addShipping', component: AddShippingComponent},
  { path: 'printReceipt', component: PrintReceiptComponent},
  { path: 'addShipping', component: AddShippingComponent},
  { path: 'onlineOrders', component: OnlineOrderComponent},
  { path: 'orderDetail/:id', component: OrderDetailComponent},
  
 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ShippingRoutingModule { }
