import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbCalendar, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-sale-report-periodic',
  templateUrl: './sale-report-periodic.component.html',
  styleUrls: ['./sale-report-periodic.component.scss']
})
export class SaleReportPeriodicComponent implements OnInit {
  filterForm!: FormGroup;
  groupedData: any[] = []; 
  loading: boolean = false;
  searchTerm: string = '';

  constructor(private fb: FormBuilder, private genericService: GenericService, private calendar: NgbCalendar) {}

  ngOnInit(): void {
    const today = this.calendar.getToday();
    this.filterForm = this.fb.group({
      startDate: [today, Validators.required],
      endDate: [today, Validators.required]
    });
    this.loadReport();
  }

  formatDate(date: NgbDateStruct) { return `${date.year}-${date.month}-${date.day}`; }

loadReport() {
  if (this.filterForm.valid) {
    this.loading = true;
    const { startDate, endDate } = this.filterForm.value;
    const query = { 
      reportType: 'productSales', 
      startDate: this.formatDate(startDate), 
      endDate: this.formatDate(endDate) 
    };

    this.genericService.getAllWithQuery(apiType.saleReports, query).subscribe({
      next: (res: any) => {
        const dateBuckets: { [key: string]: any } = {};

        // Debugging: Check karein API kya bhej rahi hai
        console.log("Full API Response:", res.data);

        (res.data || []).forEach((item: any) => {
          // 1. Date nikalna
          // Agar createdAt nahi hai to item.saleDate ya koi aur date field check karein
          let rawDate = item.createdAt || item.saleDate || 'No-Date'; 
          const dateKey = rawDate.split('T')[0];

          if (!dateBuckets[dateKey]) {
            dateBuckets[dateKey] = { 
              dateTitle: dateKey, 
              products: [], 
              totals: { orders: 0, qty: 0, cost: 0, rev: 0, gProfit: 0, disc: 0, net: 0 } 
            };
          }

          // 2. Short ID
          const shortId = item.saleDetail?.[0]?.batchDetails?.productRef?.productId || item.productId || 'N/A';

          // 3. Cost Calculation
          let manualCost = 0;
          if (item.saleDetail && item.saleDetail.length > 0) {
            item.saleDetail.forEach((d: any) => {
              manualCost += (d.saleQuantity * (d.batchDetails?.unitPrice || 0));
            });
          } else {
            // Agar saleDetail nahi hai to backend se aayi hui cost use karein
            manualCost = item.totalPurchaseCost || 0; 
          }

          const productSummary = {
            displayId: shortId,
            productName: item.productName,
            orders: item.totalOrders || 0,
            qty: item.totalQuantitySold || 0,
            cost: manualCost,
            avgPrice: (item.totalRevenue / item.totalQuantitySold) || 0,
            revenue: item.totalRevenue || 0,
            gProfit: (item.totalRevenue - manualCost),
            discount: item.totalDiscount || 0,
            netProfit: (item.totalRevenue - manualCost) - (item.totalDiscount || 0)
          };

          dateBuckets[dateKey].products.push(productSummary);

          // Totals
          dateBuckets[dateKey].totals.orders += productSummary.orders;
          dateBuckets[dateKey].totals.qty += productSummary.qty;
          dateBuckets[dateKey].totals.cost += productSummary.cost;
          dateBuckets[dateKey].totals.rev += productSummary.revenue;
          dateBuckets[dateKey].totals.gProfit += productSummary.gProfit;
          dateBuckets[dateKey].totals.disc += productSummary.discount;
          dateBuckets[dateKey].totals.net += productSummary.netProfit;
        });

        // 4. Object ko Array mein convert karna aur Sort karna
        this.groupedData = Object.values(dateBuckets).sort((a: any, b: any) => 
          new Date(b.dateTitle).getTime() - new Date(a.dateTitle).getTime()
        );

        console.log("Grouped Data for Tables:", this.groupedData);
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }
}

  getFilteredProducts(products: any[]) {
    if (!this.searchTerm) return products;
    const term = this.searchTerm.toLowerCase();
    return products.filter(p => p.productName?.toLowerCase().includes(term) || p.displayId?.toString().includes(term));
  }
}