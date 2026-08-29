import { Component, Input, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

interface PurchaseDetails {
  invoiceNo: string;
  supplierRef: string;
  walkingCustomer: boolean;
  paymentMethod: string;
  deliveryChargesIncluded: boolean;
  deliveryCharges: number;
  paymentMadeBy: string;
  subTotal: number;
  totalDiscount: number;
  totalAfterDiscount: number;
  paidAmount: number;
  remainingAmount: number;
  balanceSummary: string;
  totalPayable: number;
  extraDiscount: number;
  purchaseDate: Date;
  updateLedger: boolean;
  itemDetails: any[];
}

@Component({
  selector: 'app-purchase-detail',
  templateUrl: './purchase-detail.component.html',
  styleUrls: ['./purchase-detail.component.scss']
})
export class PurchaseDetailComponent implements OnInit {

  @Input() data!: any;
  purchaseDetails: any;
  constructor(private genericSevice: GenericService) { }
  getLocationTotal(locations: any[]): number {
    return locations.reduce((sum, loc) => sum + (loc.quantity || 0), 0);
  }
  ngOnInit(): void {
    if(this.data){
      this.genericSevice.getSingle(apiType.purchase, this.data?._id).subscribe((data:any)=>{
        this.purchaseDetails = data
      })
    }
  

    throw new Error('Method not implemented.');
  }
  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString();
  }
  ngAfterViewInit() {
  this.expandedRows = this.purchaseDetails.itemDetails.map(() => false);
}

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR'
    }).format(amount);
  }
  expandedRows: boolean[] = [];
  toggleExpand(index: number) {
  this.expandedRows[index] = !this.expandedRows[index];
  // Optional: collapse others
  // this.expandedRows = this.expandedRows.map((v, i) => i === index ? !v : false);
}
}