import { Component, OnInit } from '@angular/core';

import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, Patient } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-patient',
  templateUrl: './patient.component.html',
  styleUrls: ['./patient.component.scss']
})
export class PatientComponent implements OnInit {


  apiEndpoint = apiType.patient;
   columns:any = Patient
   tableId = MenuIds.patient
   extraParams:any={}
   options:any={showButton:true, buttonText:'Add Patient',triggerName: TriggerNames.addPatient , message: 'Add Patient'}
  constructor() { }

  ngOnInit(): void {
  
  }
}