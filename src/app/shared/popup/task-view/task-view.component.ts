import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-task-view',
  templateUrl: './task-view.component.html',
  styleUrls: ['./task-view.component.scss']
})
export class TaskViewComponent implements OnInit {
  @Input() data: any;
  @Input() invoiceHistory: any;
   message: any =[]
  

  constructor(public activeModal: NgbActiveModal) { }
  tasks:any
  saleLength:any
  loading: boolean = true;
  totalCount:any
  ngOnInit(): void {
    this.message = this.data.data
     if(this.message){
      console.log('task data for the day:', this.message);
      this.loading = false;

      this.tasks = this.message
      this.totalCount = this.tasks.length
     }else{
      this.loading = true;

     }
 


  }
}
