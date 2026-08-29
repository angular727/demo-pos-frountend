import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent implements OnInit {
  @Input() data :any
  employeeForm:any
  editMode:boolean = false
  apiEndpoint = apiType.employ+'ees';
  constructor(private fb: FormBuilder, private genericService:GenericService , private popupService:PopupService , public ngbActiveModal: NgbActiveModal,) { }

  ngOnInit(): void {
    console.log('data' , this.data)
    this.craeteForm();
    if(this.data){  
      this.editMode = true
      this.employeeForm.patchValue({
        name: this.data.name,
        phone: this.data.phone,
        salary: this.data.salary,
        designation: this.data.designation,
        status: this.data.status,
      })
    }
  }
  craeteForm(){
    this.employeeForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', [Validators.required, Validators.min(11)]],
      salary: ['', [Validators.required, Validators.min(1)]],
      designation: ['', Validators.required],
      status: ['active', Validators.required],
    });
    

  }

  options:any={showButton:true, buttonText:'Add Expense',triggerName: TriggerNames.success , message: 'Add Expense'}
onSubmit(){
  if(this.data){
    this.genericService.updateById(this.apiEndpoint,this.employeeForm.value , this.data._id, ).subscribe({
      next:(data)=>{
        console.log(data)
        this.employeeForm.reset();
        // this.popupService.openModal(this.options.triggerName, 'Staff updated successfully')
        this.closeModal()
      }
    })
  }else{
    this.genericService.create( this.apiEndpoint, this.employeeForm.value).subscribe({
      next:(data)=>{
        console.log(data)
        this.employeeForm.reset();
        // this.popupService.openModal(this.options.triggerName, 'Staff added successfully')
        this.closeModal()
      }
    })
  }
  }



  closeModal(){
    this.ngbActiveModal.dismiss('Cross Click')
  }

}   
