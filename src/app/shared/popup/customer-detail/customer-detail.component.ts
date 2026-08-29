import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from '../../constant/APIEndpoints';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.component.html',
  styleUrls: ['./customer-detail.component.scss']
})
export class CustomerDetailComponent implements OnInit {
 @Input() data:any;
  @Input() options:any;
  customer:any
  totalBalance = {
    totalDebit:0,
    totalCredit:0,
    balance:0
  }
  constructor(  private ngbActiveModal: NgbActiveModal, private genericService: GenericService) { }

  ngOnInit(): void {
  
    this.customer = this.data
    //get Transaction summary
    this.getTransactionSummary()
  }
  getTransactionSummary(){
    this.genericService.getAllWithQuery(apiType.transactionSummary, 
      {entityType:'Customer', entityId: this.customer._id})
    .subscribe(
      {
        next:(res:any)=>{
          this.totalBalance = res.data
          console.log("Transaction Summary", res)
        },
        error:(err:any)=>{
          console.log(err)
        }
      }
    )

  }
  closeModal() {
    this.ngbActiveModal.dismiss('Cross click');
  }


}
