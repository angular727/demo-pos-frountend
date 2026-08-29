import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-return-warning',
  templateUrl: './return-warning.component.html',
  styleUrls: ['./return-warning.component.scss']
})
export class ReturnWarningComponent implements OnInit {
  @Input() message;
  constructor(public activeModal: NgbActiveModal) { }
  ngOnInit(): void {

  }
   
    onConfirm(reason) {
     this.activeModal.close(reason)// Return "confirm" when user confirms
     
    }
}
