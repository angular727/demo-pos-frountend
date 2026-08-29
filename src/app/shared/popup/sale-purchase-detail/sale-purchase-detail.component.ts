import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from '../../constant/APIEndpoints';

@Component({
  selector: 'app-sale-purchase-detail',
  templateUrl: './sale-purchase-detail.component.html',
  styleUrls: ['./sale-purchase-detail.component.scss']
})
export class SalePurchaseDetailComponent implements OnInit {
  @Input() message: any;
  @Input() data: any;

  loading: boolean = true;
  saleDetail: any = [];
  purchaseDetail: any = [];
   activeTab: string = 'sale';  // Set the default active tab to 'sale'

  constructor(
    private genericService: GenericService,
    public ngbActiveModal: NgbActiveModal
  ) {}

  ngOnInit(): void {
    this.message = this.data
    console.log('message', this.message);
    console.log('data', this.data);
    this.getSaleDetail();
    this.getPurchaseDetail();
  }

  getPurchaseDetail() {
    if (this.message?.date) {
      console.log('Purchase detail request:', this.message);
      const query: any = {
        startDate: this.message.date,
        endDate: this.message.date,
      };

      this.genericService
        .getAllWithQuery(apiType.purchase, query)
        .subscribe((data: any) => {
          console.log('Purchase data:', data);
          this.purchaseDetail = data;
          this.loading = false;
        });
    }
  }

  getSaleDetail() {
    if (this.message?.date) {
      console.log('Sale detail request:', this.message);
      const query: any = {
        startDate: this.message.date,
        endDate: this.message.date,
      };

      this.genericService
        .getAllWithQuery(apiType.sale, query)
        .subscribe((data: any) => {
          console.log('Sale data:', data);
          this.saleDetail = data;
          this.loading = false;
        });
    }
  }



  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  closeModal() {
    this.ngbActiveModal.dismiss('Cross Click');
  }
}

