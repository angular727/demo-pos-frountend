import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { Employee, MenuIds } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-inactive-staff',
  templateUrl: './inactive-staff.component.html',
  styleUrls: ['./inactive-staff.component.scss']
})
export class InactiveStaffComponent implements OnInit {
  employeeForm: any;

  apiEndpoint = apiType.employ + 'ees'; // Likely '/api/employees'
  columns: any = Employee;
  tableId = MenuIds.employee;
  extraParams: any = {
    status: 'inactive' 
  };
  options: any = {
    showButton: true,
    buttonText: 'Add Staff',
    triggerName: TriggerNames.addEmployee,
    message: 'Add Staff'
  };

  constructor( private router: Router ) { }

  ngOnInit(): void {
    // No additional logic needed as extraParams will handle the filtering
  }

  activeStaff(){
    this.router.navigate(['alfalahFeature/staff']);
  }
}