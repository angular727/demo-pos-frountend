import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FooterComponent } from './footer/footer.component';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { layoutRoutingModule } from './layout-routing';
import { NgbDropdownModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { UserHeaderComponent } from './user-header/user-header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { TopHeaderComponent } from './top-header/top-header.component';
@NgModule({
  declarations: [
    FooterComponent,
    UserHeaderComponent,
    SidebarComponent,
    TopHeaderComponent
 
  ],
  imports: [
    CommonModule,
    RouterModule,
    layoutRoutingModule,
    SharedModule,
    NgbDropdownModule,
    NgbModule   
  ],
  exports:      [  
    
    FooterComponent,
    SidebarComponent
   ]
})
export class LayoutModule { }

