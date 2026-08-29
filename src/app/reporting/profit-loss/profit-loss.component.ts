import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
interface TransactionSummary {
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
  reasonFilter: string | null;
  summary: {
    totalCashIn: number;
    totalCashOut: number;
    profitLoss: number;
    profitLossStatus: string;
    totalTransactions: number;
  };
  reasonBreakdown: ReasonBreakdown[];
  generatedAt: string;
}

interface ReasonBreakdown {
  reason: string;
  totalDebit: number;
  totalCredit: number;
  netAmount: number;
  transactionCount: number;
  transactions: any[];
}
@Component({
  selector: 'app-profit-loss',
  templateUrl: './profit-loss.component.html',
  styleUrls: ['./profit-loss.component.scss']
})
export class ProfitLossComponent implements OnInit {

filterForm: FormGroup;
  summaryData: TransactionSummary | null = null;
  availableReasons: string[] = [];
  loading = false;
  error: string | null = null;
  expandedReasons: { [key: string]: boolean } = {};
Math:any = Math;
keys = [
  'customerOpeningBalance',
  'customerTransaction',
  'editInvoice',
  'expenseTransaction',
  'invoice',
  'purchaseInvoice',
  'purchaseReturn',
  'saleReturn',
  'supplierTransaction'
];
 friendlyNames = {
  customerOpeningBalance: "Customer Opening Balance",
  customerTransaction: "Customer Transaction",
  editInvoice: "Edit Invoice",
  expenseTransaction: "Expense Transaction",
  invoice: "Invoice",
  purchaseInvoice: "Purchase Invoice",
  purchaseReturn: "Purchase Return",
  saleReturn: "Sale Return",
  supplierTransaction: "Supplier Transaction"
};
  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private genericService: GenericService
  ) {
    this.filterForm = this.fb.group({
      startDate: [''],
      endDate: [''],
      reason: ['']
    });
  }

  ngOnInit() {
    this.loadReasons();
    this.loadSummary();
  }

  loadReasons() {
      this.genericService.getAll(apiType.transaction +'/reasons').subscribe({

      next: (response:any) => {
        
        this.availableReasons = response.data;
        console.log('Available Reasons:', this.availableReasons); // Debug log
      },
      error: (error) => {
        console.error('Error loading reasons:', error);
      }
    });
  }

  loadSummary() {
    this.loading = true;
    this.error = null;
    
    const params = this.buildQueryParams();
    console.log('Query Params:', params); // Debug log
      this.genericService.getAllWithQuery(apiType.transaction +'/summarized-reason',params).subscribe({
      next: (response:any) => {
        this.summaryData = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load transaction summary';
        this.loading = false;
        console.error('Error loading summary:', error);
      }
    });
  }

  private buildQueryParams(): any {
    const formValue = this.filterForm.value;
    const params: any = {};
    
    if (formValue.startDate) params.startDate = formValue.startDate;
    if (formValue.endDate) params.endDate = formValue.endDate;
    if (formValue.reason) params.reason = formValue.reason;
    
    return params;
  }

  onFilterChange() {
    this.loadSummary();
  }

  clearFilters() {
    this.filterForm.reset();
    this.loadSummary();
  }

  toggleReasonDetails(reason: string) {
    this.expandedReasons[reason] = !this.expandedReasons[reason];
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }
}