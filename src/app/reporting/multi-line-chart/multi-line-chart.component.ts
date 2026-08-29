import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-multi-line-chart',
  templateUrl: './multi-line-chart.component.html',
  styleUrls: ['./multi-line-chart.component.scss']
})
export class MultiLineChartComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  @Input() queryObj: any = {};
    public breakDownChart: ChartConfiguration['data'] = {
      labels: [],
      datasets: []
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
            text: 'Top 5 Products Sales Trend '
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Quantity Sold' }
          },
          x: {
            title: { display: true, text: 'Date' }
          }
        }
      };
  constructor(private genericService: GenericService) { }

  ngOnInit(): void {
    this.loadTopProducts()
  }
loadTopProducts() {
  this.genericService.getAllWithQuery(apiType.saleReport+ '/mostsold', this.queryObj).subscribe(
    (data) => {
      const allDates = new Set<string>();
      data.forEach(product =>
        product.sales.forEach(sale => allDates.add(sale.date))
      );
      const sortedDates = Array.from(allDates).sort();

      // Set labels (dates)
      this.breakDownChart.labels = sortedDates;

      // Create a dataset for each product
      this.breakDownChart.datasets = data.map((product, index) => {
        const salesMap = new Map<string, number>(product.sales.map((s: any) => [s.date, s.quantity]));
        const quantities: number[] = sortedDates.map(date => salesMap.get(date) || 0);
        return {
          label: product._id.productName,
          data: quantities,
          tension: 0.5,
          borderColor: this.getColor(index),
          backgroundColor: this.getColor(index, 0.2),
          borderWidth: 2,
          fill: false
        };
      });

      this.chart?.update();
    },
    (error) => {
      console.error('Error loading top products:', error);
    }
  );

}
private getColor(index: number, alpha: number = 1): string {
  const colors = [
    `rgba(54, 162, 235, ${alpha})`,  // Blue
    `rgba(255, 99, 132, ${alpha})`,  // Red
    `rgba(75, 192, 192, ${alpha})`,  // Teal
    `rgba(255, 159, 64, ${alpha})`,  // Orange
    `rgba(153, 102, 255, ${alpha})`  // Purple
  ];
  return colors[index % colors.length];
}
ngAfterViewInit() {
  setTimeout(() => this.chart?.update(), 100); // Ensure chart renders
}
}
