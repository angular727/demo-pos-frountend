import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinanceRoutingModule } from './finance-routing.module';
import { FinanceHomeComponent } from './finance-home/finance-home.component';
import { BanckAccountsComponent } from './banck-accounts/banck-accounts.component';
import { TransactionsComponent } from './transactions/transactions.component';
import { AddTransactionComponent } from './add-transaction/add-transaction.component';
import { AddAccountsComponent } from './add-accounts/add-accounts.component';
import { SharedModule } from '../shared/shared.module';
import { DailyCashComponent } from './daily-cash/daily-cash.component';


@NgModule({
  declarations: [
    FinanceHomeComponent,
    BanckAccountsComponent,
    TransactionsComponent,
    AddTransactionComponent,
    AddAccountsComponent,
    DailyCashComponent
  ],
  imports: [
    CommonModule,
    FinanceRoutingModule,
    SharedModule
  ]
})
export class FinanceModule { }
