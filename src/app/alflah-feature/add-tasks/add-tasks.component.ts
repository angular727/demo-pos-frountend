import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-add-tasks',
  templateUrl: './add-tasks.component.html',
  styleUrls: ['./add-tasks.component.scss']
})
export class AddTasksComponent implements OnInit {

  @Input() message: any;
  @Input() data: any;
  taskForm: FormGroup;
 editMode: boolean = false

  constructor(private fb: FormBuilder, private genericService: GenericService, private popupService: PopupService , public ngbActiveModal: NgbActiveModal,) {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      date: ['']
    });
  }

  ngOnInit(): void {
    if(this.data){
this.editMode = true
      this.taskForm.patchValue(this.data);

    }
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
     if(this.editMode){
      this.genericService.updateById(apiType.task, this.taskForm.value, this.data._id).subscribe({
        
        next: (data:any) => {
          this.taskForm.reset();
          this.popupService.openModal({success:true},'Task Updated Successfully')
          this.closeModal()
        }
      })

     }else{
      this.genericService.create(apiType.task, this.taskForm.value).subscribe({
        
        next: (data:any) => {
          this.taskForm.reset();
          this.popupService.openModal({success:true},'Task Added Successfully')
          this.closeModal()
        }
      })
     }

     
      // You can handle the form submission logic here
    }
  }


  closeModal(){
    this.ngbActiveModal.dismiss('Cross Close')
  }

}