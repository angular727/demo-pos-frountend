import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-sale-view',
  templateUrl: './sale-view.component.html',
  styleUrls: ['./sale-view.component.scss']
})
export class SaleViewComponent implements OnInit {

  @Input() data: any;
  @Input() invoiceHistory: any;
  message:any
  constructor(public activeModal: NgbActiveModal) { }
  sale:any
  totalCount:any
  saleLength:any
  isLoading: boolean = true;
  ngOnInit(): void {
    console.log('Sales data for the day:', this.data);
    this.message = this.data.data
     if(this.message){
    
      this.isLoading = false;

      this.sale = this.message
      this.saleLength = this.sale.length
      this.totalCount = this.sale.length
     }else{
      this.isLoading = true;

     }
 


  }
}

