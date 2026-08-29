import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PurchaseRoutingModule } from './purchase-routing.module';
import { PurchaseListComponent } from './purchase-list/purchase-list.component';
import { SharedModule } from '../shared/shared.module';
import { PurchaseHomeComponent } from './purchase-home/purchase-home.component';
import { AddPurchaseComponent } from './add-purchase/add-purchase.component';
import { PurchaseInvoiceImagesComponent } from './purchase-invoice-images/purchase-invoice-images.component';
import { AddPurchaseInvoiceImagesComponent } from './add-purchase-invoice-images/add-purchase-invoice-images.component';
import { PurchaseDetailComponent } from './purchase-detail/purchase-detail.component';
import { NgbDateAdapter, NgbDateNativeAdapter, NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PurchaseReturnComponent } from './purchase-return/purchase-return.component';
import { PurchaseReturnListComponent } from './purchase-return-list/purchase-return-list.component';


@NgModule({
  declarations: [
    PurchaseListComponent,
    PurchaseHomeComponent,
    AddPurchaseComponent,
    PurchaseInvoiceImagesComponent,
    AddPurchaseInvoiceImagesComponent,
    PurchaseDetailComponent,
    PurchaseReturnComponent,
    PurchaseReturnListComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    PurchaseRoutingModule,
    NgbDatepickerModule,
    NgbModule,
    
  ],
  
})
export class PurchaseModule { }
