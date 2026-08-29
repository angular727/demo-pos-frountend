import { Component, OnInit } from '@angular/core';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, Tasks } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.scss']
})
export class TasksComponent implements OnInit {

 userRole:any;
   
   apiEndpoint = apiType.task;
  
   columns:any = Tasks
   tableId = MenuIds.tasks
   extraParams:any={}
   options:any={showButton:true, buttonText:'Add Task',triggerName: TriggerNames.addTask , message: 'Add Task'}
   constructor() { }
   ngOnInit(): void {
     
   }
 }



