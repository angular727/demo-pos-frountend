import { Component, OnInit, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-sale-analytics',
  templateUrl: './sale-analytics.component.html',
  styleUrls: ['./sale-analytics.component.scss']
})
export class SaleAnalyticsComponent implements OnInit {

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  // Sales Trend Chart
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      { data: [], label: 'Daily Revenue', fill: false, borderColor: '#42A5F5' },
      { data: [], label: 'Daily Sales', fill: false, borderColor: '#66BB6A' }
    ]
  };
  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: { legend: { position: 'top' } }
  };

  // Top Products Chart
  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      { data: [], label: 'Quantity Sold', backgroundColor: '#42A5F5' }
    ]
  };
  public barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: { legend: { position: 'top' } }
  };

  // Payment Distribution Chart
  public pieChartData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#42A5F5', '#66BB6A', '#FFA726', '#EF5350'] }]
  };
  public pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: { legend: { position: 'top' } }
  };

  summary = {
    totalRevenue: 0,
    totalSales: 0,
    totalQuantity: 0,
    totalDiscount: 0
  };

  constructor(private genericService: GenericService, ) {}

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.genericService.getAllWithQuery(apiType.saleReport + '/analytics', {}).subscribe({
      next: (response:any) => {
        // Update Summary
        this.summary = response.data.summary;

        // Update Sales Trend
        this.lineChartData.labels = response.data.salesTrend.map((item: any) => item._id);
        this.lineChartData.datasets[0].data = response.data.salesTrend.map((item: any) => item.dailyRevenue);
        this.lineChartData.datasets[1].data = response.data.salesTrend.map((item: any) => item.dailySales);

        // Update Top Products
        this.barChartData.labels = response.data.topProducts.map((item: any) => item._id.productName);
        this.barChartData.datasets[0].data = response.data.topProducts.map((item: any) => item.totalQuantity);

        // Update Payment Distribution
        this.pieChartData.labels = response.data.paymentDistribution.map((item: any) => 
          item.paymentInfo[0]?.name || 'Unknown'
        );
        this.pieChartData.datasets[0].data = response.data.paymentDistribution.map((item: any) => item.count);

        // Update charts
        this.chart?.update();
      },
      error: (error) => console.error('Error loading analytics:', error)
    });
  }
}