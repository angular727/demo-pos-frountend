import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-customer-khata',
  templateUrl: './customer-khata.component.html'
})
export class CustomerKhataComponent implements OnInit {
  transactions: any[] = [];
  summary: any = { totalDebit: 0, totalCredit: 0, netBalance: 0 };

  page: number = 1;
  pageSize: number = 20;
  totalItems: number = 0;

  startDate: string = '';
  endDate: string = '';
  activeFilter: string = 'today';

  loading: boolean = false;

  constructor(private genericService: GenericService) { }

  ngOnInit(): void {
    this.setFilter('today');
  }

  setFilter(type: string) {
    const today = new Date();
    this.page = 1;
    this.activeFilter = type;

    if (type === 'today') {
      this.startDate = this.formatDate(today);
      this.endDate = this.formatDate(today);
    }
    else if (type === 'week') {
      const lastWeek = new Date();
      lastWeek.setDate(today.getDate() - 7);
      this.startDate = this.formatDate(lastWeek);
      this.endDate = this.formatDate(today);
    }
    else if (type === 'all') {
      this.startDate = '';
      this.endDate = '';
    }

    this.fetchReport();
  }

  // Called when user manually picks dates and clicks "Apply Filter"
  applyFilter() {
    this.activeFilter = '';
    this.page = 1;
    this.fetchReport();
  }

  formatDate(date: Date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    return [year, month, day].join('-');
  }

  fetchReport() {
    this.loading = true;
    const params = { startDate: this.startDate, endDate: this.endDate };

    this.genericService.getPaginatedWithQuery(
      'customer-khata/reports/master-ledger',
      this.pageSize,
      this.page,
      params,
      'desc'
    ).subscribe({
      next: (res: any) => {
        this.transactions = res.data || [];
        this.summary = res.summary || { totalDebit: 0, totalCredit: 0, netBalance: 0 };
        this.totalItems = res.totalItems || 0;
        this.loading = false;
      },
      error: () => {
        this.transactions = [];
        this.loading = false;
      }
    });
  }

  onPageChange(p: number) {
    this.page = p;
    this.fetchReport();
  }

  formatNum(n: number) {
    return Number(n || 0).toLocaleString('en-PK');
  }
}