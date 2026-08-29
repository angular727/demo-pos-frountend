import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Console } from 'console';
@Component({
  selector: 'app-sucess-messages',
  templateUrl: './sucess-messages.component.html',
  styleUrls: ['./sucess-messages.component.scss']
})
export class SucessMessagesComponent implements OnInit {
  @Input() message;
  constructor(public activeModal: NgbActiveModal) { }

  ngOnInit(): void {
  const  meesage=this.message
   console.log('meesage', meesage);
  }

}
