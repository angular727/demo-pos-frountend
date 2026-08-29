import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FinanceHomeComponent } from './finance-home/finance-home.component';
import { AddAccountsComponent } from './add-accounts/add-accounts.component';
import { BanckAccountsComponent } from './banck-accounts/banck-accounts.component';
import { TransactionsComponent } from './transactions/transactions.component';
import { DailyCashComponent } from './daily-cash/daily-cash.component';



const routes: Routes = [
  {  path: '', component: FinanceHomeComponent,

 children: [
  { path: 'payments', component: TransactionsComponent},

  { path: 'accounts', component: BanckAccountsComponent},
  { path: 'dailyCash', component: DailyCashComponent},

  
 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FinanceRoutingModule { }
