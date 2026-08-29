import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SaleHomeComponent } from './sale-home/sale-home.component';
import { AddSaleComponent } from './add-sale/add-sale.component';
import { SaleListComponent } from './sale-list/sale-list.component';
import { OnlineOrderComponent } from './online-order/online-order.component';
import { SaleReturnComponent } from './sale-return/sale-return.component';
import { SaleReturnListComponent } from './sale-return-list/sale-return-list.component';
import { SaleInvoiceComponent } from './sale-invoice/sale-invoice.component';
import { NewQuotationComponent } from './new-quotation/new-quotation.component';
import { on } from 'events';
import { OnlineOrderDoneComponent } from './online-order-done/online-order-done.component';
import { UrduInvoiceViewComponent } from './urdu-invoice-view/urdu-invoice-view.component';
import { SaleReportTodayComponent } from './sale-report-today/sale-report-today.component';
import { OfflineDataSyncComponent } from './offline-data-sync/offline-data-sync.component';
import { ProductPriceManagerComponent } from './product-price-manager/product-price-manager.component';
import { ProductSalesHistoryComponent } from './product-sales-history/product-sales-history.component';
import { SaleReportPeriodicComponent } from './sale-report-periodic/sale-report-periodic.component';


const routes: Routes = [
  {  path: '', component: SaleHomeComponent,

 children: [
  { path: 'new-sale', component: AddSaleComponent},
  { path: 'new-sale/:id', component: AddSaleComponent},


  { path: 'saleList', component: SaleListComponent},
  { path: 'online-order', component: OnlineOrderComponent},
  { path: 'online-order/:id', component: AddSaleComponent},


  { path: 'saleReturn', component: SaleReturnComponent},
  { path: 'sale-invoice', component: SaleInvoiceComponent},
  { path: 'saleReturnList', component: SaleReturnListComponent},

  { path: 'quotation', component: NewQuotationComponent},
  { path: 'online-order-done', component: OnlineOrderDoneComponent},
  { path: 'urdu-invoice-view', component: UrduInvoiceViewComponent},
  { path: 'urdu-invoice-view/:id', component: UrduInvoiceViewComponent},

  { path: 'saleReportToday', component: SaleReportTodayComponent},

  { path: 'OfflineDataSync', component:OfflineDataSyncComponent}, 
  { path: 'productsalePrice', component:ProductPriceManagerComponent}, 
  { path: 'productSalesHistory', component:ProductSalesHistoryComponent},
  { path: 'Date-wise Sales Report' , component:SaleReportPeriodicComponent }


  
 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SaleRoutingModule { }
