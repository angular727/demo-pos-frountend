import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import 'jspdf-autotable';
import jsPDF from 'jspdf';

import { TransactionService } from 'src/app/services/transactions/transaction.service';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { DailyCash, MenuIds } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { NgbCalendar, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { DateRangeService } from 'src/app/services/utilities/date-ranges.service';
interface CashEntry {
  totalDebit: number;
  totalCredit: number;
  balance: number;

}
@Component({
  selector: 'app-daily-cash',
  templateUrl: './daily-cash.component.html',
  styleUrls: ['./daily-cash.component.scss']
})
export class DailyCashComponent implements OnInit {
products:any =[];
apiEndpoint = apiType.transaction;
// LowerstockColumns = LowerstockColumns
columns:any = DailyCash
tableId = MenuIds.cashFlow
options:any = {showButton:true, buttonText:'Add Payment',triggerName: TriggerNames.addTransactions , message: 'Add Transaction'}
extraParams:any={}
//filter
selectedView: 'daily' | 'yesterday' | 'weekly'  = 'daily';
selectedFilter: string = 'All';
fromDate: NgbDateStruct;
toDate: NgbDateStruct;

// Sample data (replace with actual data service)
dateFilter:any={startDate:'',endDate:''}

// Summary values
totalIncome: number = 0;
totalExpenses: number = 0;
netCashFlow: number = 0;

cashEntries: CashEntry =
  {
    totalDebit: 0,
    totalCredit: 0,
    balance: 0,
  }
  // Add more sample data as needed

filterOptions = [
  { id: 'All', label: 'All Transactions' },
  { id: 'Customer', label: 'Customer Payments' },
  { id: 'Supplier', label: 'Supplier Payments' },
  { id: 'Expense', label: 'Expenses' },
  { id: 'Payment', label: 'Other Accounts' },
  // { id: 'Other', label: 'Other' }
];
constructor( private popupService:PopupService,private dateRangeService: DateRangeService, private genericService: GenericService) {

}

ngOnInit(): void {
  this.dateFilter = this.dateRangeService.getTodayRange()
  this.dateFilter.dateFilter= 'transactionDate'
  //assigned default date and extra params
  this.extraParams = {...this.extraParams,...this.dateFilter}
}








onViewChange(view: 'daily' | 'yesterday' | 'weekly'): void {
  //if selectedView is null and user selected again a view thee generic table date filter should reset
  if(!this.selectedView ) this.options = {...this.options,dateFilterReset: true}
  this.selectedView = view;
  
  if(view == 'daily'){
    this.dateFilter = this.dateRangeService.getTodayRange()
  }else if(view == 'weekly'){
    this.dateFilter = this.dateRangeService.getThisWeekRange()
  
  }else if(view == 'yesterday'){
    this.dateFilter = this.dateRangeService.getYesterdayRange()
  }

  if(this.dateFilter?.startDate && this.dateFilter?.endDate){
    this.extraParams = {...this.extraParams,...this.dateFilter}
  }
  

}

onFilterChange(filter: string): void {

  this.selectedFilter = filter;
  this.extraParams.entityType = this.selectedFilter
  this.extraParams = {...this.extraParams,...this.dateFilter}
 
  console.log('this.selectedFilter' , this.selectedFilter)
 
}



// Helper method to get CSS class for amount display
getAmountClass(amount: number): string {
  return amount <= 0 ? 'text-success' : 'text-danger';
}

totals(totals: any) {
  console.log('this.totals',totals)
  if(totals.topFilterObject?.startDate && totals.topFilterObject?.endDate){
    this.selectedView =null
  }
  this.cashEntries.totalCredit = totals.totalCredit || 0
  this.cashEntries.totalDebit = totals.totalDebit || 0
  this.cashEntries.balance = totals.balance || 0

}
}