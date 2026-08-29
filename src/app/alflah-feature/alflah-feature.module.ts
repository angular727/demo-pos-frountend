import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AlflahFeatureRoutingModule } from './alflah-feature-routing.module';
import { AlflahHomeComponent } from './alflah-home/alflah-home.component';
import { PatientComponent } from './patient/patient.component';
import { AddPatientComponent } from './add-patient/add-patient.component';
import { AddStaffComponent } from './add-staff/add-staff.component';
import { StaffComponent } from './staff/staff.component';
import { AttendenceComponent } from './attendence/attendence.component';
import { TasksComponent } from './tasks/tasks.component';
import { AddTasksComponent } from './add-tasks/add-tasks.component';
import { SharedModule } from '../shared/shared.module';
import { TodayAttendenceComponent } from './today-attendence/today-attendence.component';
import { AddExpenseComponent } from './add-expense/add-expense.component';
import { ExpenseListComponent } from './expense/expense-list.component';
import { ExpenseDetailsComponent } from './popup/expense-details/expense-details.component';
import { InactiveStaffComponent } from './inactive-staff/inactive-staff.component';
import { ExpenseReportComponent } from './expense-report/expense-report.component';


@NgModule({
  declarations: [
    AlflahHomeComponent,
    PatientComponent,
    AddPatientComponent,
    AddStaffComponent,
    StaffComponent,
    AttendenceComponent,
    TasksComponent,
    AddTasksComponent,
    TodayAttendenceComponent,
    AddExpenseComponent,
    ExpenseListComponent,
    ExpenseDetailsComponent,
    InactiveStaffComponent,
    ExpenseReportComponent,
   
  ],
  imports: [
    CommonModule,
    AlflahFeatureRoutingModule,
    SharedModule
  ]
})
export class AlflahFeatureModule { }
