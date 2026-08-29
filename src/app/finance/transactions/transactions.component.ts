import { Component, Input, OnInit } from '@angular/core';

import 'jspdf-autotable';
import jsPDF from 'jspdf';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { TransactionService } from 'src/app/services/transactions/transaction.service';
import { MenuIds, TransactionColumns } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit {
  apiEndpoint = apiType.transaction;
   
    columns:any = TransactionColumns
    tableId = MenuIds.transactionList
    extraParams:any={}
    options:any={showButton:true, buttonText:'Add Transaction',triggerName: TriggerNames.addTransactions , message: 'Add Transaction'}
    constructor() { }
    ngOnInit(): void {
      
    }
  
  
}
