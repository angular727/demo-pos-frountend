import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PeopleHomeComponent } from './people-home/people-home.component';
import { AddCustomerComponent } from './add-customer/add-customer.component';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { AddSupplierComponent } from './add-supplier/add-supplier.component';
import { SupplierListComponent } from './supplier-list/supplier-list.component';
import { CustomerRateComponent } from './customer-rate/customer-rate.component';
import { CustomerInvoiceHistopryComponent } from './customer-invoice-histopry/customer-invoice-histopry.component';
import { SalesmanListComponent } from './salesman-list/salesman-list.component';
import { SalesmanLedgerComponent } from './salesman-ledger/salesman-ledger.component';
import { SalesmanLedgerDetailComponent } from './salesman-ledger-detail/salesman-ledger-detail.component';
import { CustomerKhataLedgerDetailComponent } from './customer-khata-ledger-detail/customer-khata-ledger-detail.component';
import { CustomerKhataListComponent } from './customer-khata-list/customer-khata-list.component';
import { CustomerKhataComponent } from './customer-khata/customer-khata.component';

const routes: Routes = [
  {  path: '', component: PeopleHomeComponent,

 children: [
  { path: 'addCustomer', component: AddCustomerComponent},

  { path: 'customers', component: CustomerListComponent},

  { path: 'new-supplier', component: AddSupplierComponent},
  { path: 'customer-ledger', component: CustomerInvoiceHistopryComponent},
  { path: 'suppliers', component: SupplierListComponent},
  { path: 'customersRate', component: CustomerRateComponent},
  { path: 'salesManList', component: SalesmanListComponent},
  { path: 'salesManLedger', component: SalesmanLedgerComponent},
  { path: 'salesman/ledger/:id', component: SalesmanLedgerComponent },
  { path: 'salesman-ledger/:id', component: SalesmanLedgerDetailComponent },

      { path: 'customer-khata-list', component: CustomerKhataListComponent },
      
      // 2. Individual Customer Ledger (ID based)
      { path: 'customer-ledger/:id', component: CustomerKhataLedgerDetailComponent },
      
      // 3. Master Ledger / Market Summary Report
      { path: 'customer-khata-report', component: CustomerKhataComponent },
  
  
 ]
}
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PeopleRoutingModule { }
