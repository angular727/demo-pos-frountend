import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportingRoutingModule } from './reporting-routing.module';
import { ReportingHomeComponent } from './reporting-home/reporting-home.component';
import { CustomerLedgerComponent } from './customer-ledger/customer-ledger.component';
import { SaleReportComponent } from './sale-report/sale-report.component';
import { PurchaseReportComponent } from './sale-purchase-report/purchase-report.component';
import { CalandarComponent } from './calandar/calandar.component';
import { PoductProfitComponent } from './poduct-profit/poduct-profit.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SharedModule } from '../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { NgChartsModule } from 'ng2-charts';

import { AgingReportComponent } from './aging-report/aging-report.component';
import { SupplierLedgerComponent } from './supplier-ledger/supplier-ledger.component';
import { ProductProfitDetailComponent } from './product-profit-detail/product-profit-detail.component';
import { NgxEchartsModule } from 'ngx-echarts';
import { MultiLineChartComponent } from './multi-line-chart/multi-line-chart.component';
import { BarChartProfitComponent } from './bar-chart-profit/bar-chart-profit.component';
import { SaleAnalyticsComponent } from './sale-analytics/sale-analytics.component';
import { SaleChartComponent } from './sale-chart/sale-chart.component';
import { ProfitLossComponent } from './profit-loss/profit-loss.component';
import { StockReportComponent } from './stock-report/stock-report.component';
import { SaleReportDetailsComponent } from './sale-report-details/sale-report-details.component';
import { OverAllReportComponent } from './over-all-report/over-all-report.component';
import { DayByDaySaleReportComponent } from './day-by-day-sale-report/day-by-day-sale-report.component';
import { DailyStockReportComponent } from './daily-stock-report/daily-stock-report.component';
import { DayByDayProductReportComponent } from './day-by-day-product-report/day-by-day-product-report.component';
import { ExportComponent } from './export/export.component';
import { StockAdjustReportComponent } from './stock-adjust-report/stock-adjust-report.component';
import { UniversalReportComponent } from './universal-report/universal-report.component';


@NgModule({
  declarations: [
    ReportingHomeComponent,
    CustomerLedgerComponent,
    SaleReportComponent,
   
    PurchaseReportComponent,
        CalandarComponent,
        PoductProfitComponent,
        DashboardComponent,
        AgingReportComponent,
        SupplierLedgerComponent,
        ProductProfitDetailComponent,
        MultiLineChartComponent,
        BarChartProfitComponent,
        SaleAnalyticsComponent,
        SaleChartComponent,
        ProfitLossComponent,
        StockReportComponent,
        SaleReportDetailsComponent,
        OverAllReportComponent,
        DayByDaySaleReportComponent,
        DailyStockReportComponent,
        DayByDayProductReportComponent,
        ExportComponent,
        StockAdjustReportComponent,
        UniversalReportComponent,
      
  ],
  imports: [
    CommonModule,
    ReportingRoutingModule,
    SharedModule,
    ReactiveFormsModule,
    NgChartsModule,
    
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts')
    })
   
  ]
})
export class ReportingModule { }
