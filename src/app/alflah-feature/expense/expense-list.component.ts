import { Component, OnInit } from '@angular/core';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { Expense, MenuIds } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-expense-list',
  templateUrl: './expense-list.component.html',
  styleUrls: ['./expense-list.component.scss']
})
export class ExpenseListComponent implements OnInit {

 userRole:any;
   
   apiEndpoint = apiType.expense;
  
   columns:any = Expense
   tableId = MenuIds.expense
   extraParams:any={}
   options:any={showButton:true, buttonText:'Add Expense',triggerName: TriggerNames.addExpense , message: 'Add Expense'}
   constructor() { }
   ngOnInit(): void {
     
   }
 }
