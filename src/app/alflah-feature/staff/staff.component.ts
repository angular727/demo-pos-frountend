import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { Employee, MenuIds, Patient } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-staff',
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss']
})
export class StaffComponent implements OnInit {
  employeeForm:any

  apiEndpoint = apiType.employ+'ees';
   columns:any = Employee
   tableId = MenuIds.employee
  extraParams: any = {
    status: 'active' 
  };
  options: any = {
    showButton: true,
    buttonText: 'Add Staff',
    triggerName: TriggerNames.addEmployee,
    message: 'Add Staff'
  };
  constructor(private router:Router) { }

  ngOnInit(): void {
  }

  inactiveStaff(){
    this.router.navigate(['alfalahFeature/inactive-staff']);
  }
}