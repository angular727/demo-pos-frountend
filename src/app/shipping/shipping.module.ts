import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ShippingRoutingModule } from './shipping-routing.module';
import { ShippingHomeComponent } from './shipping-home/shipping-home.component';
import { ShippingComponent } from './shipping/shipping.component';
import { AddShippingComponent } from './add-shipping/add-shipping.component';
import { PrintReceiptComponent } from './print-receipt/print-receipt.component';
import { SharedModule } from '../shared/shared.module';
import { PrintViewComponent } from './print-view/print-view.component';
import { OnlineOrderComponent } from './online-order/online-order.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';


@NgModule({
  declarations: [
    ShippingHomeComponent,
    ShippingComponent,
    AddShippingComponent,
    PrintReceiptComponent,
    PrintViewComponent,
    OnlineOrderComponent,
    OrderDetailComponent
  ],
  imports: [
    CommonModule,
    ShippingRoutingModule,
    SharedModule
  ]
})
export class ShippingModule { }
