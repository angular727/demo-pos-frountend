import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportingHomeComponent } from './reporting-home/reporting-home.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CalandarComponent } from './calandar/calandar.component';
import { CustomerLedgerComponent } from './customer-ledger/customer-ledger.component';
import { PoductProfitComponent } from './poduct-profit/poduct-profit.component';
import { PurchaseReportComponent } from './sale-purchase-report/purchase-report.component';
import { SaleReportComponent } from './sale-report/sale-report.component';
import { AgingReportComponent } from './aging-report/aging-report.component';
import { SupplierLedgerComponent } from './supplier-ledger/supplier-ledger.component';
import { ProductProfitDetailComponent } from './product-profit-detail/product-profit-detail.component';
import { ProfitLossComponent } from './profit-loss/profit-loss.component';
import { StockReportComponent } from './stock-report/stock-report.component';
import { OverAllReportComponent } from './over-all-report/over-all-report.component';
import { DayByDaySaleReportComponent } from './day-by-day-sale-report/day-by-day-sale-report.component';
import { DailyStockReportComponent } from './daily-stock-report/daily-stock-report.component';
import { DayByDayProductReportComponent } from './day-by-day-product-report/day-by-day-product-report.component';
import { ExportComponent } from './export/export.component';
import { StockAdjustReportComponent } from './stock-adjust-report/stock-adjust-report.component';
import { UniversalReportComponent } from './universal-report/universal-report.component';

const routes: Routes = [
  {  path: '', component: ReportingHomeComponent,

 children: [
  { path: 'calandar', component: CalandarComponent},
  { path: 'customerLedger', component: CustomerLedgerComponent},
  { path: 'productProfit', component: PoductProfitComponent},
  { path: 'purchaseReport', component: PurchaseReportComponent},
  { path: 'saleReport', component: SaleReportComponent},
  // { path: 'cstomerInvoiceHistory', component: CustomerInvoiceHistoryComponent},
  { path: 'agingReport', component: AgingReportComponent},
  { path: 'supplierLedger', component: SupplierLedgerComponent},
  { path: 'productProfitDetail/:id', component:ProductProfitDetailComponent},
  {path: 'profitLossReport',component:ProfitLossComponent },
  {path: 'stock-report',component:StockReportComponent },
  { path: 'overAllReport', component: OverAllReportComponent },
  { path: 'daybaydayReport', component:DayByDaySaleReportComponent},
  { path: 'daily-stock-report', component:DailyStockReportComponent},
  { path: 'daybaydayproductReport', component:DayByDayProductReportComponent},
  { path: 'export', component: ExportComponent},
  { path: 'stock-adjust-report', component: StockAdjustReportComponent},
  { path: 'universal-report', component: UniversalReportComponent },
 ]
},
{ path: 'dashboard', component: DashboardComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportingRoutingModule { }
