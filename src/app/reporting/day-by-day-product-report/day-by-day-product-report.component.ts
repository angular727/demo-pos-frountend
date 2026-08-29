import { Component, OnInit, Inject } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-day-by-day-product-report',
  templateUrl: './day-by-day-product-report.component.html'
})
export class DayByDayProductReportComponent implements OnInit {

  private dailyGroupsMap: { [date: string]: any } = {};
  displayedSummary: any[] = [];
  loading: boolean = false;
  expandedDate: string | null = null;
  searchTerm: string = '';

  months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  years: number[] = [];
  daysInMonth: any[] = [];
  selectedMonth: number = new Date().getMonth();
  selectedYear: number = new Date().getFullYear();
  selectedDate: string = '';

  users: any[] = [];
  selectedUserId: string = 'all';

  monthTotals = { qty: 0, revenue: 0, profit: 0 };
  excelLoading = false;
  downloadingDay: string | null = null;

  private searchChanged$ = new Subject<string>();
  private readonly reportEndpoint = 'day-by-day-product-report';

  constructor(private genericService: GenericService, private aut: AuthService) {
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 5; i++) { this.years.push(currentYear - i); }
  }

  ngOnInit(): void {
    this.generateDays();
    this.loadUsers();
    this.searchChanged$.pipe(debounceTime(400), distinctUntilChanged()).subscribe(() => this.loadInitialData());
    this.loadInitialData(); // Current month ka poora data
  }

  loadUsers() {
    this.genericService.getAll(apiType.users).subscribe({
      next: (list: any) => { this.users = list || []; },
      error: () => {}
    });
  }

  onUserChange() {
    this.dailyGroupsMap = {};
    this.expandedDate = null;
    this.loadInitialData();
  }

  onYearChange() {
    this.generateDays();
    this.dailyGroupsMap = {};
    this.expandedDate = null;
    this.loadInitialData();
  }

  onMonthClick(m: number) {
    this.selectedMonth = m;
    this.generateDays();
    this.dailyGroupsMap = {};
    this.expandedDate = null;
    this.loadInitialData();
  }

  // Selected month ki poori range: 1st se lekar (current month ho to aaj tak, warna month ke aakhri din tak)
  private getMonthRange(): { start: string, end: string, days: number } {
    const days = new Date(this.selectedYear, Number(this.selectedMonth) + 1, 0).getDate();
    const mm = (Number(this.selectedMonth) + 1).toString().padStart(2, '0');
    const start = `${this.selectedYear}-${mm}-01`;
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === Number(this.selectedYear) && today.getMonth() === Number(this.selectedMonth);
    const end = isCurrentMonth ? today.toISOString().split('T')[0] : `${this.selectedYear}-${mm}-${days.toString().padStart(2, '0')}`;
    return { start, end, days };
  }

  loadInitialData() {
    const { start, end, days } = this.getMonthRange();
    this.selectedDate = end;
    this.fetchData(start, end, days + 1);
  }

  fetchData(start: string, end: string, limit: number = 100) {
    this.loading = true;
    const query = { startDate: start, endDate: end, search: this.searchTerm || '', userId: this.selectedUserId, limit };
    this.genericService.getAllWithQuery(this.reportEndpoint, query).subscribe({
      next: (res: any) => {
        (res.data || []).forEach((day: any) => this.dailyGroupsMap[day.date] = day);
        this.rebuildSummary();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  downloadExcel() {
    const { start, end } = this.getMonthRange();
    this.excelLoading = true;
    this.downloadExcelRange(start, end, () => this.excelLoading = false);
  }

  downloadDayExcel(day: any, event: Event) {
    event.stopPropagation(); // card ka toggle (expand/collapse) trigger na ho
    this.downloadingDay = day.date;
    this.downloadExcelRange(day.date, day.date, () => this.downloadingDay = null);
  }

  private downloadExcelRange(start: string, end: string, onDone: () => void) {
    const query = { startDate: start, endDate: end, search: this.searchTerm || '', userId: this.selectedUserId };
    this.genericService.getBlobWithQuery(`${this.reportEndpoint}/excel`, query).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Product-Sales-Report-${start}_to_${end}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        onDone();
      },
      error: () => onDone()
    });
  }

  generateDays() {
    this.daysInMonth = [];
    const totalDays = new Date(this.selectedYear, Number(this.selectedMonth) + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      const fullDate = `${this.selectedYear}-${(Number(this.selectedMonth) + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
      this.daysInMonth.push({
        dayNum: i,
        dayName: new Date(this.selectedYear, this.selectedMonth, i).toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: fullDate
      });
    }
  }

  onDayClick(date: string) {
    this.selectedDate = date;
    if (this.dailyGroupsMap[date]) { this.expandedDate = date; } 
    else { this.fetchData(date, date); }
  }

  rebuildSummary() {
    this.displayedSummary = Object.values(this.dailyGroupsMap)
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
    this.monthTotals = {
      qty: this.displayedSummary.reduce((s: number, d: any) => s + (d.totalQty || 0), 0),
      revenue: this.displayedSummary.reduce((s: number, d: any) => s + (d.totalRevenue || 0), 0),
      profit: this.displayedSummary.reduce((s: number, d: any) => s + (d.totalNetProfit || 0), 0)
    };
  }

  onSearchInput() { this.searchChanged$.next(this.searchTerm); }
  toggleDate(date: string) { this.expandedDate = (this.expandedDate === date) ? null : date; }
}