import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import * as e from 'express';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-add-patient',
  templateUrl: './add-patient.component.html',
  styleUrls: ['./add-patient.component.scss']
})
export class AddPatientComponent implements OnInit {
  @Input() data:any
  editMode:boolean = false
  patientForm:any
  apiEndpoint = apiType.patient
  constructor( private fb: FormBuilder , private genericService:GenericService , private popupService:PopupService, private ngbActiveModal : NgbActiveModal ) {  }

  ngOnInit(): void {
    console.log('data', this.data);
    this.createForm();

    if(this.data){
      this.editMode = true;
      this.patientForm.patchValue({
        name: this.data.name,
        phone: this.data.phone,
        payment: this.data.payment,
        description: this.data.description
      })
    }
  }
  createForm(){
    this.patientForm = this.fb.group({
      name: ['', Validators.required],
      phone: [''],
      payment: ['', [Validators.required, Validators.min(1)]],
      description: [''],
    });
  }
  
  onSubmit(){
   if(this.data){
    console.log('Edit ' , this.patientForm.value , this.data._id);
    this.genericService.updateById(this.apiEndpoint, this.patientForm.value , this.data._id).subscribe({
      next:(data)=>{
        console.log(data);
        this.patientForm.reset();
        this.popupService.openModal(TriggerNames.success, 'Patient updated successfully')
        this.closeModal()
      }
    })
   }else{
    console.log( 'New Data' , this.patientForm.value);
    this.genericService.create(this.apiEndpoint, this.patientForm.value).subscribe({
      next: (res) => {
        console.log(res);
        this.patientForm.reset();
        this.popupService.openModal(TriggerNames.success, 'Patient added successfully')
      }
    })
  }
  }

  closeModal(){
    this.ngbActiveModal.dismiss('Cross Click')

  }
}
