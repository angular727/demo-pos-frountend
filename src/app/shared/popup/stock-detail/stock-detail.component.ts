import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-stock-detail',
  templateUrl: './stock-detail.component.html',
  styleUrls: ['./stock-detail.component.scss']
})
export class StockDetailComponent implements OnInit {
  @Input() data: any;
  product: any;
  constructor(private ngbActiveModal: NgbActiveModal) { }

  ngOnInit(): void {
    this.product = this.data
  }
  closeModal() {
    this.ngbActiveModal.dismiss('Cross click');
  }

  totalPriceFormatter = (row: any) => {
      //total price after dicsount

    const totalPrice = row.totalInventory * row.unitPrice * (1 - row.discount / 100);
      return parseFloat(totalPrice.toFixed(2)); // Round and convert to number at the end
    }

  

}
