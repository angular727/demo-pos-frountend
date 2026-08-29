import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-bar-chart-profit',
  templateUrl: './bar-chart-profit.component.html',
  styleUrls: ['./bar-chart-profit.component.scss']
})
export class BarChartProfitComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
@Input() queryObj: any = {};
  public profitChart: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{
      label: 'Total Profit',
      data: [],
      backgroundColor: 'rgba(75, 192, 192, 0.8)', // Teal
      borderColor: 'rgba(75, 192, 192, 1)',
      borderWidth: 1
    }]
  };

  public chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Top 5 Most Profitable Products '
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Profit ($)' }
      },
      x: {
        title: { display: true, text: 'Product Name' }
      }
    }
  };

  constructor(private genericService: GenericService,) {}

  ngOnInit() {
    this.loadProfitableProducts();
  }

  ngAfterViewInit() {
    setTimeout(() => this.chart?.update(), 100); // Ensure chart renders
  }

  loadProfitableProducts() {
    const startDate = '2025-03-01';
    const endDate = '2025-03-31'; // Adjust as needed
    this.genericService.getAllWithQuery(apiType.saleReport + '/mostprofitable', this.queryObj).subscribe(
      (data) => {
        this.profitChart.labels = data.map(item => item._id.productName);
        this.profitChart.datasets[0].data = data.map(item => item.totalProfit);
        this.chart?.update();
      },
      (error) => {
        console.error('Error loading profitable products:', error);
      }
    );
  }
}