import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SaleRoutingModule } from './sale-routing.module';
import { SaleHomeComponent } from './sale-home/sale-home.component';
import { SaleListComponent } from './sale-list/sale-list.component';
import { AddSaleComponent } from './add-sale/add-sale.component';
import { SharedModule } from '../shared/shared.module';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { SaleReturnComponent } from './sale-return/sale-return.component';
import { SaleReturnListComponent } from './sale-return-list/sale-return-list.component';
import { OnlineOrderComponent } from './online-order/online-order.component';
import { SaleInvoiceComponent } from './sale-invoice/sale-invoice.component';
import { NewQuotationComponent } from './new-quotation/new-quotation.component';
import { QuotationListComponent } from './quotation-list/quotation-list.component';
import { OnlineOrderDoneComponent } from './online-order-done/online-order-done.component';
import { NewSaleDesignComponent } from './new-sale-design/new-sale-design.component';
import { UrduInvoiceViewComponent } from './urdu-invoice-view/urdu-invoice-view.component';
import { A11yModule } from "@angular/cdk/a11y";
import { SaleReportTodayComponent } from './sale-report-today/sale-report-today.component';
import { OfflineDataSyncComponent } from './offline-data-sync/offline-data-sync.component';
import { ProductPriceManagerComponent } from './product-price-manager/product-price-manager.component';
import { ProductSalesHistoryComponent } from './product-sales-history/product-sales-history.component';
import { SaleReportPeriodicComponent } from './sale-report-periodic/sale-report-periodic.component';


@NgModule({
  declarations: [
    SaleHomeComponent,
    SaleListComponent,
    AddSaleComponent,
    SaleReturnComponent,
    SaleReturnListComponent,
    OnlineOrderComponent,
    SaleInvoiceComponent,
    NewQuotationComponent,
    QuotationListComponent,
    OnlineOrderDoneComponent,
    NewSaleDesignComponent,
    UrduInvoiceViewComponent,
    SaleReportTodayComponent,
    OfflineDataSyncComponent,
    ProductPriceManagerComponent,
    ProductSalesHistoryComponent,
    SaleReportPeriodicComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    NgbPopoverModule,
    SaleRoutingModule,
    A11yModule
]
})
export class SaleModule { }
