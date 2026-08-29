import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { banckAccountColumns, MenuIds, TransactionColumns } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-banck-accounts',
  templateUrl: './banck-accounts.component.html',
  styleUrls: ['./banck-accounts.component.scss']
})
export class BanckAccountsComponent implements OnInit {
 apiEndpoint = apiType.paymentAccount;
   
    columns:any = banckAccountColumns
    tableId = MenuIds.bankAccountList
    extraParams:any={}
    options:any={showButton:true, buttonText:'Add Bank Account',triggerName: TriggerNames.addAccount , message: 'Add Bank Account'}
    constructor() { }
    ngOnInit(): void {
      
    }
  
}

