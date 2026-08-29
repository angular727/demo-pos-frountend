import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { SettingsHomeComponent } from './settings-home/settings-home.component';
import { AddBankComponent } from './add-bank/add-bank.component';
import { AddCaseTypeComponent } from './add-case-type/add-case-type.component';
import { AddCategoryComponent } from './add-category/add-category.component';
import { AddCustomerTypeComponent } from './add-customer-type/add-customer-type.component';
import { AddExpenseCategoryComponent } from './add-expense-category/add-expense-category.component';
import { AddPlaceComponent } from './add-place/add-place.component';
import { AddUnitComponent } from './add-unit/add-unit.component';
import { BankListComponent } from './bank-list/bank-list.component';
import { CaseTypeListComponent } from './case-type-list/case-type-list.component';
import { CategoryListComponent } from './category-list/category-list.component';
import { CustomerTypeListComponent } from './customer-type-list/customer-type-list.component';
import { ExpenseCategoryListComponent } from './expense-category-list/expense-category-list.component';
import { PlaceListComponent } from './place-list/place-list.component';
import { UnitListComponent } from './unit-list/unit-list.component';

import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  declarations: [
    SettingsHomeComponent,
    AddBankComponent,
    AddCaseTypeComponent,
    AddCategoryComponent,
    AddCustomerTypeComponent,
    AddExpenseCategoryComponent,
    AddPlaceComponent,
    AddUnitComponent,
    BankListComponent,
    CaseTypeListComponent,
    CategoryListComponent,
    CustomerTypeListComponent,
    ExpenseCategoryListComponent,
    PlaceListComponent,
    UnitListComponent,
  ],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    NgbNavModule,
    SharedModule,
  
  ]
})
export class SettingsModule { }
