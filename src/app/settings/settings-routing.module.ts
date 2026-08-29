import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SettingsHomeComponent } from './settings-home/settings-home.component';
import { CategoryListComponent } from './category-list/category-list.component';
import { UserListComponent } from '../users/user-list/user-list.component';

const routes: Routes = [
  {  path: '', component: SettingsHomeComponent,

 children: [
  { path: 'settings', component: CategoryListComponent},
  { path: 'usersList', component: UserListComponent},

 ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SettingsRoutingModule { }
