import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-sale-report-details',
  templateUrl: './sale-report-details.component.html',
  styleUrls: ['./sale-report-details.component.scss']
})
export class SaleReportDetailsComponent implements OnInit {

  @Input() data: any;
  saleData: any[] = [];
  orderSearchTerm: string = '';

  ngOnInit(): void {
    console.log('Received @Input data:', this.data?.data);
    this.saleData = this.data?.data || [];
  }

  // 🔍 Filtered list based on order number
  filteredSales(): any[] {
    if (!this.orderSearchTerm?.trim()) {
      return this.saleData;
    }

    const search = this.orderSearchTerm.toLowerCase();
    return this.saleData.filter(sale =>
      sale.orderNo?.toString().toLowerCase().includes(search)
    );
  }
}
