import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-day-by-day-sale-report',
  templateUrl: './day-by-day-sale-report.component.html'
})
export class DayByDaySaleReportComponent implements OnInit {
  private allCachedSales: any[] = []; 
  private fetchedDates: Set<string> = new Set(); 
  allDailyGroups: any[] = [];       
  displayedSummary: any[] = [];     
  
  isLoading: boolean = false;
  expandedDate: string | null = null; 
  itemsToShow: number = 20;

  // Header Sliders & Year Selection
  months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  years: number[] = [];
  daysInMonth: any[] = [];
  selectedMonth: number = new Date().getMonth();
  selectedYear: number = new Date().getFullYear();
  selectedDate: string = '';

  constructor(private genericService: GenericService, private router: Router) {
    // Generate last 5 years
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      this.years.push(currentYear - i);
    }
  }

  ngOnInit(): void {
    this.getTotalsDATA()
    // this.generateDays();

    // const today = new Date();
    // const yesterday = new Date();
    // yesterday.setDate(today.getDate() - 1);

    // const date1 = today.toISOString().split('T')[0];
    // const date2 = yesterday.toISOString().split('T')[0];
    
    // this.selectedDate = date1;
    // this.fetchSpecificDate(date2, () => {
    //   this.fetchSpecificDate(date1);
    // });
  }

  generateDays() {
    this.daysInMonth = [];
    // Selected Year aur Month ke mutabiq total days nikalna
    const totalDays = new Date(this.selectedYear, Number(this.selectedMonth) + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(this.selectedYear, this.selectedMonth, i);
      const dayStr = i.toString().padStart(2, '0');
      const monthStr = (Number(this.selectedMonth) + 1).toString().padStart(2, '0');
      const fullDate = `${this.selectedYear}-${monthStr}-${dayStr}`;
      
      this.daysInMonth.push({
        dayNum: i,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: fullDate
      });
    }
  }

  selectMonth(index: number) {
    this.selectedMonth = index;
    this.generateDays();
  }

  onDayClick(dateStr: string) {
    this.selectedDate = dateStr;
    if (this.fetchedDates.has(dateStr)) {
      this.expandedDate = dateStr;
      return;
    }
    this.fetchSpecificDate(dateStr);
  }

  private fetchSpecificDate(dateStr: string, callback?: Function) {
    this.isLoading = true;
    const paramsObj = { startDate: dateStr, endDate: dateStr };

    this.genericService.getAllByUser(apiType.sale, '', paramsObj).subscribe({
      next: (res: any) => {
        const newData = res.data || res || [];
        const combined = [...this.allCachedSales, ...newData];
        this.allCachedSales = Array.from(new Map(combined.map(s => [s['orderNo'], s])).values());
        
        this.fetchedDates.add(dateStr);
        this.processData();
        
        this.expandedDate = dateStr;
        this.isLoading = false;
        if (callback) callback();
      },
      error: () => {
        this.isLoading = false;
        if (callback) callback();
      }
    });
  }

  private processData() {
    const groups: { [key: string]: any } = {};
    
    this.allCachedSales.forEach((sale: any) => {
      const dateKey = new Date(sale.createdAt || sale.saleDate).toISOString().split('T')[0];
      if (!groups[dateKey]) {
        groups[dateKey] = { date: dateKey, totalBill: 0, totalReceived: 0, totalProfit: 0, totalQty: 0, sales: [] };
      }
      
      let sQty = 0, sProfit = 0;
      if (sale.saleDetail) {
        sale.saleDetail.forEach((item: any) => {
          sQty += Number(item.saleQuantity || 0);
          sProfit += (Number(item.productProfit || 0) - Number(item.saleDiscount || 0));
        });
      }
      
      groups[dateKey].totalBill += (sale.grandTotal || sale.subTotal || 0);
      groups[dateKey].totalReceived += (sale.receivedAmount || 0);
      groups[dateKey].totalProfit += sProfit;
      groups[dateKey].totalQty += sQty;
      groups[dateKey].sales.push({ ...sale, calcQty: sQty, calcProfit: sProfit });
    });

    this.allDailyGroups = Object.values(groups).sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    this.updateDisplayedList();
  }

  updateDisplayedList() {
    this.displayedSummary = this.allDailyGroups.slice(0, this.itemsToShow);
  }

  onScroll(event: any) {
    const element = event.target;
    if (Math.ceil(element.scrollHeight - element.scrollTop) <= element.clientHeight + 2) {
      if (!this.isLoading && this.itemsToShow < this.allDailyGroups.length) {
        this.itemsToShow += 10; 
        this.updateDisplayedList();
      }
    }
  }

  toggleDate(date: string) {
    this.expandedDate = (this.expandedDate === date) ? null : date;
  }

 api = "inventory-total"
  getTotalsDATA(){
    this.genericService.getAll(this.api).subscribe({
      next: (res: any) => {
        console.log("Totals Data:", res);
      },
      error: (err) => {
        console.error("API Error", err);
      }
    });
  }
}