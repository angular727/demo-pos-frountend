import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-transaction-view',
  templateUrl: './transaction-view.component.html',
  styleUrls: ['./transaction-view.component.scss']
})
export class TransactionViewComponent implements OnInit {

  @Input() data: any;
  @Input() invoiceHistory: any;
  message:any = []

  constructor(public activeModal: NgbActiveModal) { }
  transaction:any
  saleLength:any
  loading: boolean = true;
  totalCount:any
  ngOnInit(): void {
    this.message = this.data.data
     if(this.message){
      console.log('task data for the day:', this.message);
      this.loading = false;

      this.transaction = this.message
      this.totalCount = this.transaction.length
     }else{
      this.loading = true;

     }
 


  }
}
