import { Component, OnInit } from '@angular/core';
import { CustomerInvoicePdfService } from 'src/app/services/utilities/customerInvoices.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-customer-invoice-histopry',
  templateUrl: './customer-invoice-histopry.component.html',
  styleUrls: ['./customer-invoice-histopry.component.scss']
})
export class CustomerInvoiceHistopryComponent implements OnInit {
  reportData: any;
  customers: any;
  startDate: Date;
  endDate: Date;
  customer: any;

  constructor(
    private customerInvoicePdfService: CustomerInvoicePdfService,
    private genericService: GenericService,
    private popupService: PopupService
  ) {}

  firstDate: Date = new Date();
  secondDate: Date;
  openingBalance: number = 0;
  invoiceHistory: any[] = [];

  ngOnInit() {
    // Initialize dates
    this.firstDate = new Date(); // Current date
    this.secondDate = new Date(this.firstDate); // Clone current date
    this.secondDate.setMonth(this.secondDate.getMonth() - 1); // Set to one month earlier

    // Assign to startDate and endDate
    this.startDate = new Date(this.secondDate); // One month earlier
    this.endDate = new Date(this.firstDate); // Current date

    // console.log("First Date (endDate):", this.formatDate(this.endDate));
    // console.log("Second Date (startDate):", this.formatDate(this.startDate));
  }

  onDateDateChange(newDate: any) {
    // Reset data when date changes
    this.resetData();
    
    setTimeout(() => {
      // console.log("Updated start date:", this.formatDate(this.startDate));
      // console.log("Updated end date:", this.formatDate(this.endDate));

      if (this.formatDate(this.startDate) && this.formatDate(this.endDate) && this.customer?._id) {
        this.getInVoiceHistory();
      }
    }, 10);
  }

  onCustomerSearch(search) {
    let query: any = {};
    let searchTerm = search.term;
    if (searchTerm.trim() !== '') {
      query.name = searchTerm;
      this.genericService.getAllWithQuery(apiType.customer, query).subscribe(
        results => {
          this.customers = results;
        },
        error => {
          // console.error('Error:', error);
        }
      );
    } else {
      this.customers = []; // Clear options if search term is empty
    }
  }

  onCustomerSelect(event) {
    // Reset data when customer changes
    this.resetData();
    
    // console.log("Start date:", this.formatDate(this.startDate), "End date:", this.formatDate(this.endDate));
    // console.log("Customer is:", event);
    this.customer = event;
    this.getInVoiceHistory();
  }

  // New method to reset all data
  resetData(): void {
    this.reportData = null;
    this.invoiceHistory = [];
    this.openingBalance = 0;
  }

  getInVoiceHistory() {
    this.getOpeningBalance();

    const startDate = this.formatDate(this.startDate);
    const endDate = this.formatDate(this.endDate);

    if (this.customer?._id) {
      this.genericService
        .getAllWithQuery(`${apiType.transaction}/detail-ledger`, {
          entityId: this.customer._id,
          dateFilter: 'saleDate',
          startDate: startDate,
          endDate: endDate
        })
        .subscribe({
          next: (data: any) => {
            console.log("Data received:", data)
            if (data.data?.length > 0) {
              this.reportData = this.customerInvoicePdfService.generateSampleData(data.data);
              console.log("Report data:", this.reportData);
              this.reportData.dateRange.from = startDate ;
              this.reportData.dateRange.to = endDate;
              this.reportData.invoices = [...this.reportData.invoices].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
              this.invoiceHistory = this.reportData.invoices;
              // console.log("Report data invoices:", this.reportData.invoices);
            } else {
              this.popupService.openModal(TriggerNames.error, 'No data found for selected date range and customer');
            }
          }
        });
    }
  }
  addInvoice(): void {
    const newInvoice = {
      invoiceNumber: `INV-00${this.reportData.invoices.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      items: [],
      subtotal: 0,
      discount: 0,
      deliveryCharges: 0,
      grandTotal: 0
    };
    this.reportData.invoices.push(newInvoice);
  }

  removeInvoice(index: number): void {
    this.reportData.invoices.splice(index, 1);
  }

  private formatDate(date: any): string {
    if (!date) {
      return '';
    }

    let dateObj: Date;

    // Handle different input types
    if (typeof date === 'string') {
      // If it's an ISO string or similar, create a Date object
      dateObj = new Date(date);
    } else if (date instanceof Date) {
      dateObj = date;
    } else if (date.toDate && typeof date.toDate === 'function') {
      // Handle Moment or similar objects
      dateObj = date.toDate();
    } else {
      try {
        dateObj = new Date(date);
      } catch (e) {
        console.error('Unable to parse date:', date);
        return '';
      }
    }

    if (isNaN(dateObj.getTime())) {
      console.error('Invalid date:', date);
      return '';
    }

    // Format as YYYY-MM-DD without timezone conversion
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getOpeningBalance(): void {
    console.log('Start date is:', this.formatDate(this.startDate), 'Customer ID:', this.customer?._id);

    if (this.customer?._id && this.startDate) {
      this.genericService
        .getAllWithQuery(
          `${apiType.transaction}/openingBalance/${this.customer._id}/${this.formatDate(this.startDate)}`
        )
        .subscribe({
          next: (data: any) => {
            if (data) {
              this.openingBalance = data.data.openingBalance;
              console.log('Opening balance:', data.data);
            }
          },
          error: (error: any) => {
            console.error('Error fetching opening balance:', error);
          },
          complete: () => {
            console.log('Opening balance fetch completed');
          }
        });
    }
  }

  generatePdf(): void {
    if (!this.openingBalance) {
      console.warn('Opening balance not available. Fetching...');
      this.getOpeningBalance();
    }
    this.reportData = {
      ...this.reportData,
      openingBalance: this.openingBalance
    };

    this.customerInvoicePdfService.generateCustomerInvoiceReport(
      this.reportData,
      `${this.reportData.accountName}_invoice_report`
    );
  }

  previewPdf(): void {
    if (!this.openingBalance) {
      console.warn('Opening balance not available. Fetching...');
      this.getOpeningBalance();
    }

    this.reportData = {
      ...this.reportData,
      openingBalance: this.openingBalance
    };
    this.customerInvoicePdfService.openCustomerInvoiceReport(this.reportData);
    console.log('Report data with opening balance:', this.reportData);
  }
}

























// import { Component, OnInit } from '@angular/core';
// import { CustomerInvoicePdfService } from 'src/app/services/utilities/customerInvoices.service';
// import { GenericService } from 'src/app/services/utilities/generic.service';
// import { PopupService } from 'src/app/services/utilities/popup.service';
// import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

// @Component({
//   selector: 'app-customer-invoice-histopry',
//   templateUrl: './customer-invoice-histopry.component.html',
//   styleUrls: ['./customer-invoice-histopry.component.scss']
// })
// export class CustomerInvoiceHistopryComponent implements OnInit {
//   reportData: any;
//   customers: any;
//   startDate: Date;
//   endDate: Date;
//   customer: any;

//   constructor(
//     private customerInvoicePdfService: CustomerInvoicePdfService,
//     private genericService: GenericService,
//     private popupService: PopupService
//   ) {}

//   firstDate: Date = new Date();
//   secondDate: Date;
//   openingBalance: number = 0;
//   invoiceHistory: any[] = [];

//   ngOnInit() {
//     // Initialize dates
//     this.firstDate = new Date(); // Current date
//     this.secondDate = new Date(this.firstDate); // Clone current date
//     this.secondDate.setMonth(this.secondDate.getMonth() - 1); // Set to one month earlier

//     // Assign to startDate and endDate
//     this.startDate = new Date(this.secondDate); // One month earlier
//     this.endDate = new Date(this.firstDate); // Current date

//     // console.log("First Date (endDate):", this.formatDate(this.endDate));
//     // console.log("Second Date (startDate):", this.formatDate(this.startDate));
//   }

//   onDateDateChange(newDate: any) {
//     setTimeout(() => {
//       // console.log("Updated start date:", this.formatDate(this.startDate));
//       // console.log("Updated end date:", this.formatDate(this.endDate));

//       if (this.formatDate(this.startDate) && this.formatDate(this.endDate) && this.customer?._id) {
//         this.getInVoiceHistory();
//       }
//     }, 10);
//   }

//   onCustomerSearch(search) {
//     let query: any = {};
//     let searchTerm = search.term;
//     if (searchTerm.trim() !== '') {
//       query.name = searchTerm;
//       this.genericService.getAllWithQuery(apiType.customer, query).subscribe(
//         results => {
//           this.customers = results;
//         },
//         error => {
//           // console.error('Error:', error);
//         }
//       );
//     } else {
//       this.customers = []; // Clear options if search term is empty
//     }
//   }

//   onCustomerSelect(event) {
//     // console.log("Start date:", this.formatDate(this.startDate), "End date:", this.formatDate(this.endDate));
//     // console.log("Customer is:", event);
//     this.customer = event;
//     this.getInVoiceHistory();
//   }

//   getInVoiceHistory() {
//     this.getOpeningBalance();

//     const startDate = this.formatDate(this.startDate);
//     const endDate = this.formatDate(this.endDate);

//     if (this.customer?._id) {
//       this.genericService
//         .getAllWithQuery(`${apiType.transaction}/detail-ledger`, {
//           entityId: this.customer._id,
//           dateFilter: 'saleDate',
//           startDate: startDate,
//           endDate: endDate
//         })
//         .subscribe({
//           next: (data: any) => {
//             console.log("Data received:", data)
//             if (data.data?.length > 0) {
//               this.reportData = this.customerInvoicePdfService.generateSampleData(data.data);
//               console.log("Report data:", this.reportData);
//               this.reportData.dateRange.from = startDate ;
//               this.reportData.dateRange.to = endDate;
//               this.reportData.invoices = [...this.reportData.invoices].reverse();
//               this.invoiceHistory = this.reportData.invoices;
//               // console.log("Report data invoices:", this.reportData.invoices);
//             } else {
//               this.popupService.openModal(TriggerNames.error, 'No data found for selected date range and customer');
//             }
//           }
//         });
//     }
//   }
//   addInvoice(): void {
//     const newInvoice = {
//       invoiceNumber: `INV-00${this.reportData.invoices.length + 1}`,
//       date: new Date().toISOString().split('T')[0],
//       items: [],
//       subtotal: 0,
//       discount: 0,
//       deliveryCharges: 0,
//       grandTotal: 0
//     };
//     this.reportData.invoices.push(newInvoice);
//   }

//   removeInvoice(index: number): void {
//     this.reportData.invoices.splice(index, 1);
//   }

//   private formatDate(date: any): string {
//     if (!date) {
//       return '';
//     }

//     let dateObj: Date;

//     // Handle different input types
//     if (typeof date === 'string') {
//       // If it's an ISO string or similar, create a Date object
//       dateObj = new Date(date);
//     } else if (date instanceof Date) {
//       dateObj = date;
//     } else if (date.toDate && typeof date.toDate === 'function') {
//       // Handle Moment or similar objects
//       dateObj = date.toDate();
//     } else {
//       try {
//         dateObj = new Date(date);
//       } catch (e) {
//         console.error('Unable to parse date:', date);
//         return '';
//       }
//     }

//     if (isNaN(dateObj.getTime())) {
//       console.error('Invalid date:', date);
//       return '';
//     }

//     // Format as YYYY-MM-DD without timezone conversion
//     const year = dateObj.getFullYear();
//     const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Months are 0-based
//     const day = String(dateObj.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   }

//   getOpeningBalance(): void {
//     console.log('Start date is:', this.formatDate(this.startDate), 'Customer ID:', this.customer?._id);

//     if (this.customer?._id && this.startDate) {
//       this.genericService
//         .getAllWithQuery(
//           `${apiType.transaction}/openingBalance/${this.customer._id}/${this.formatDate(this.startDate)}`
//         )
//         .subscribe({
//           next: (data: any) => {
//             if (data) {
//               this.openingBalance = data.data.openingBalance;
//               console.log('Opening balance:', data.data);
//             }
//           },
//           error: (error: any) => {
//             console.error('Error fetching opening balance:', error);
//           },
//           complete: () => {
//             console.log('Opening balance fetch completed');
//           }
//         });
//     }
//   }

//   generatePdf(): void {
//     if (!this.openingBalance) {
//       console.warn('Opening balance not available. Fetching...');
//       this.getOpeningBalance();
//     }
//     this.reportData = {
//       ...this.reportData,
//       openingBalance: this.openingBalance
//     };

//     this.customerInvoicePdfService.generateCustomerInvoiceReport(
//       this.reportData,
//       `${this.reportData.accountName}_invoice_report`
//     );
//   }

//   previewPdf(): void {
//     if (!this.openingBalance) {
//       console.warn('Opening balance not available. Fetching...');
//       this.getOpeningBalance();
//     }

//     this.reportData = {
//       ...this.reportData,
//       openingBalance: this.openingBalance
//     };
//     this.customerInvoicePdfService.openCustomerInvoiceReport(this.reportData);
//     console.log('Report data with opening balance:', this.reportData);
//   }
// }