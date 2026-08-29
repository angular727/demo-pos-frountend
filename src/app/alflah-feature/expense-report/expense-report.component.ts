import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-expense-report',
  templateUrl: './expense-report.component.html',
  styleUrls: ['./expense-report.component.scss']
})
export class ExpenseReportComponent implements OnInit {

 constructor(private genericService: GenericService) { }

  apiEndpoint = apiType.expense;
  allExpenses: any[] = [];
  filteredExpenses: any[] = [];
  categories: string[] = ['All'];
  searchTerm: string = '';
  
  years: number[] = [2026, 2027, 2028, 2029, 2030];
  months = [
    { name: 'Jan', value: 0 }, { name: 'Feb', value: 1 }, { name: 'Mar', value: 2 },
    { name: 'Apr', value: 3 }, { name: 'May', value: 4 }, { name: 'Jun', value: 5 },
    { name: 'Jul', value: 6 }, { name: 'Aug', value: 7 }, { name: 'Sep', value: 8 },
    { name: 'Oct', value: 9 }, { name: 'Nov', value: 10 }, { name: 'Dec', value: 11 }
  ];

  selectedYear: number = new Date().getFullYear();
  selectedMonth: number = new Date().getMonth();
  selectedCategory: string = 'All';
  totalAmount: number = 0;
  isLoading: boolean = false;

  ngOnInit(): void {
    this.fetchData();
  }

  fetchData() {
    this.isLoading = true;
    this.genericService.getAllWithQueryForAdmin(this.apiEndpoint, {}).subscribe({
      next: (res: any) => {
        this.allExpenses = res.data ? res.data : res;
        const cats = this.allExpenses.map(item => item.expenseCategoryRef?.name).filter(c => c);
        this.categories = ['All', ...new Set(cats)];
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    const search = this.searchTerm.toLowerCase();
    this.filteredExpenses = this.allExpenses.filter(exp => {
      const expDate = new Date(exp.date);
      const matchYear = expDate.getFullYear() === Number(this.selectedYear);
      const matchMonth = expDate.getMonth() === Number(this.selectedMonth);
      const matchCategory = this.selectedCategory === 'All' || exp.expenseCategoryRef?.name === this.selectedCategory;
      const matchSearch = !this.searchTerm || 
                          exp.name?.toLowerCase().includes(search) || 
                          exp.description?.toLowerCase().includes(search);
      
      return matchYear && matchMonth && matchCategory && matchSearch;
    });
    this.calculateTotal();
  }

  calculateTotal() {
    this.totalAmount = this.filteredExpenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  }

  selectYear(year: number) { this.selectedYear = year; this.applyFilters(); }
  selectMonth(monthVal: number) { this.selectedMonth = monthVal; this.applyFilters(); }




}
