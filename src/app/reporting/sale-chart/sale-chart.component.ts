import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-sale-chart',
  templateUrl: './sale-chart.component.html',
  styleUrls: ['./sale-chart.component.scss']
})
export class SaleChartComponent implements OnInit {

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  @Input() queryObj: any;
  // Line Chart Configuration
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      { 
        data: [], 
        label: 'Invoice Count', 
        fill: false, 
        borderColor: '#42A5F5',
        tension: 0.1
      },
      // { 
      //   data: [], 
      //   label: 'Invoice Count', 
      //   fill: false, 
      //   borderColor: '#66BB6A',
      //   tension: 0.1,
      //   yAxisID: 'y1'
      // }
    ]
  };

  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      // y: {
      //   position: 'left',
      //   title: { display: true, text: 'Sales Amount ($)' }
      // },
      y: {
        position: 'left',
        title: { display: true, text: 'Total Invoice' }
      }
    }
  };

  summary = {
    // totalRevenue: 0,
    totalInvoices: 0,
    // totalItemsSold: 0
  };

  constructor(private genericService: GenericService,) {}

  ngOnInit(): void {
    this.loadDailySales();
  }

  loadDailySales(): void {
    this.genericService.getAllWithQuery(apiType.saleReport + '/saleTrend',this.queryObj).subscribe({
      next: (response:any) => {
        // Update Summary
        this.summary = response.data.summary;

        // Update Chart Data
        this.lineChartData.labels = response.data.dailySales.map((item: any) => item.date);
        this.lineChartData.datasets[0].data = response.data.dailySales.map((item: any) => item.invoiceCount);
        // this.lineChartData.datasets[1].data = response.data.dailySales.map((item: any) => item.invoiceCount);

        // Update chart
        this.chart?.update();
      },
      error: (error) => console.error('Error loading daily sales:', error)
    });
  }

}