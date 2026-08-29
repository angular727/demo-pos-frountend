import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { AgingReport, MenuIds } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-aging-report',
  templateUrl: './aging-report.component.html',
  styleUrls: ['./aging-report.component.scss']
})
export class AgingReportComponent implements OnInit {

       customerForm:any
    apiEndpoint = apiType.transaction + '/customer-aging-report'

    // pos/transaction/customer-aging-report
   
    columns:any = AgingReport
    tableId = MenuIds.agingReport
    extraParams:any={  }
    
   data:any = [];
  constructor(private fb: FormBuilder, private router: Router,private modalService: NgbModal,
     private genericService:GenericService , private authService:AuthService,) { }

//  data: any = null;
  selectedCustomer: any = null;

  ngOnInit(): void {
    this.createForm();
    // this.getingle();
    this.genericService.getAll(this.apiEndpoint).subscribe((res: any) => {
      this.data = res.data;
      console.log('res', this.data);
    }, (err: any) => {
      console.log('error in getting all', err);
    });
  }

 openTransactionModal(content: any) {
    this.modalService.open(content, { size: 'xl', scrollable: true });
  }
  getCustomerColor(index: number): string {
    const colors = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14'];
    return colors[index % colors.length];
  }

  // Method to view customer transactions
  viewTransactions(customer: any): void {
    this.selectedCustomer = this.selectedCustomer?.customerId === customer.customerId ? null : customer;
  }

  // Method to format transaction type
  getTransactionType(reason: string): string {
    switch (reason) {
      case 'invoice':
        return 'Invoice';
      case 'customerOpeningBalance':
        return 'Opening Balance';
      case 'editInvoice':
        return 'Edited Invoice';
      default:
        return reason;
    }
  }

  // Optional: Method to calculate percentage for aging
  getAgingPercentage(amount: number): number {
    if (!this.data || this.data.summary.totalOutstanding === 0) return 0;
    return (amount / this.data.summary.totalOutstanding) * 100;
  }

  // Optional: Method to export data
  exportData(): void {
    // Add export functionality here
    console.log('Exporting data...', this.data);
  }


  apiendpointss = 'api/customer-aging-report/60f1b2e3c4567890abcdef12?asOfDate=2024-12-31'
createForm(){
  this.customerForm = this.fb.group({
      customerId: [''],
      date: ['']
    });
}
    onSubmit(): void {
      const formValues = {
        customerId: this.customerForm.value.customerId,
        date: this.customerForm.value.date
      }
    console.log('Form Values:', this.customerForm.value);
   
      this.genericService.getAllWithQuery(this.apiendpointss ).subscribe((res: any) => {
        this.data = res.data;
        console.log('Customer Data:', this.data);
      }, (err: any) => {
        console.log('error in getting all', err);
      });
    
      
  }

}