import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PeopleRoutingModule } from './people-routing.module';
import { PeopleHomeComponent } from './people-home/people-home.component';
import { AddCustomerComponent } from './add-customer/add-customer.component';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { AddSupplierComponent } from './add-supplier/add-supplier.component';
import { SupplierListComponent } from './supplier-list/supplier-list.component';
import { SharedModule } from '../shared/shared.module';
import { CustomerRateComponent } from './customer-rate/customer-rate.component';
import { CustomerInvoiceHistopryComponent } from './customer-invoice-histopry/customer-invoice-histopry.component';
import { SalesmanListComponent } from './salesman-list/salesman-list.component';
import { SalesmanLedgerComponent } from './salesman-ledger/salesman-ledger.component';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SalesmanLedgerDetailComponent } from './salesman-ledger-detail/salesman-ledger-detail.component';
import { CustomerKhataComponent } from './customer-khata/customer-khata.component';
import { CustomerKhataListComponent } from './customer-khata-list/customer-khata-list.component';
import { CustomerKhataLedgerDetailComponent } from './customer-khata-ledger-detail/customer-khata-ledger-detail.component';


@NgModule({
  declarations: [
    PeopleHomeComponent,
    AddCustomerComponent,
    CustomerListComponent,
    AddSupplierComponent,
    SupplierListComponent,
    CustomerRateComponent,
    CustomerInvoiceHistopryComponent,
    SalesmanListComponent,
    SalesmanLedgerComponent,
    SalesmanLedgerDetailComponent,
    CustomerKhataComponent,
    CustomerKhataListComponent,
    CustomerKhataLedgerDetailComponent
  ],
  imports: [
    CommonModule,
    PeopleRoutingModule,
    SharedModule,
    FormsModule,    // <--- Yahan add kiya
    RouterModule,   // <--- Yahan add kiya
    NgbModule 
  ]
})
export class PeopleModule { }
