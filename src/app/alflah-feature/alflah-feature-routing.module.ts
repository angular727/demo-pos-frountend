import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientComponent } from './patient/patient.component';
import { AlflahHomeComponent } from './alflah-home/alflah-home.component';
import { AddStaffComponent } from './add-staff/add-staff.component';
import { StaffComponent } from './staff/staff.component';
import { AttendenceComponent } from './attendence/attendence.component';
import { TasksComponent } from './tasks/tasks.component';
import { TodayAttendenceComponent } from './today-attendence/today-attendence.component';
import { ExpenseListComponent } from './expense/expense-list.component';
import { InactiveStaffComponent } from './inactive-staff/inactive-staff.component';
import { ExpenseReportComponent } from './expense-report/expense-report.component';

const routes: Routes = [
  {  path: '', component: AlflahHomeComponent,

 children: [
  { path: 'patients', component: PatientComponent},
  { path: 'staff', component: StaffComponent},
  { path: 'attendence', component: AttendenceComponent},
  { path: 'todayAttendence', component: TodayAttendenceComponent},
  { path: 'expense', component: ExpenseListComponent},
  { path: 'inactive-staff', component: InactiveStaffComponent},
  { path: 'expenseReport', component: ExpenseReportComponent},



  { path: 'task', component: TasksComponent},



  
 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AlflahFeatureRoutingModule { }
