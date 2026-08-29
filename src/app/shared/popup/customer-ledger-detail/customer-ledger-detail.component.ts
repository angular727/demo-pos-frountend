import { Component, Input, OnInit } from '@angular/core';
import jsPDF from 'jspdf';
import { apiType } from '../../constant/APIEndpoints';
import * as moment from 'moment';
import { FormBuilder } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-customer-ledger-detail',
  templateUrl: './customer-ledger-detail.component.html',
  styleUrls: ['./customer-ledger-detail.component.scss']
})
export class CustomerLedgerDetailComponent implements OnInit {
  // @Input() data: any;
  @Input() data: any;
  previousePayable = 0
  balanceCalculation = 0
  remainingAmount = 0
  loading:boolean = true
  defaultStartDate = moment().subtract(1, 'months').format("YYYY-MM-DD");
  defaultEndDate =   moment().format("YYYY-MM-DD")
  searchQueryObj:any = {startDate: this.defaultStartDate, endDate:  this.defaultEndDate};
  customerId:any
  amountPayable:any
  totals:any = {
  
    subTotal: 0,
    totalDiscount: 0,
    grandTotal: 0,
    
  
  }
    apiEPoint = apiType.customer;
    fields = [
      // { name: 'name', label: 'Customer Name', type: 'text', searchable:true, wholeObject:true },
      { name: 'startDate', label: 'Start Date', type: 'date',  value: this.defaultStartDate},
      { name: 'endDate', label: 'End Date', type: 'date',  value: this.defaultEndDate},
  
    ];
    paymentAccounts:any
    options:any =[]
    invoiceHistory: any= [];
    sale:any
    constructor(private genericService:GenericService ,private fb: FormBuilder) {}
  
    ngOnInit(): void {
      console.log('data' , this.data)
      // console.log("fields-- ",this.fields);
      this.customerId = this.data?._id;
     this.remainingAmount = this.data.amountPayable
      console.log('data' , this.data)
    
      this.getAllInvoiceHistory()
    }
  accountName:any
  // getAllInvoiceHistory(){
  //   if(this.customerId){
  //     this.searchQueryObj.customerId = this.customerId
  //   }
  //   this.invoiceHistory = []
  //   this.genericService.getAllWithQuery(apiType.sale , this.searchQueryObj)
  //   // this.genericService.getAllWithQuery(apiType.reports + '/customerledger', this.searchQueryObj)
  //    .subscribe(result => {
  //     console.log(' result  ' ,  result )
  //     this.sale = result;
  //     this.totals.grandTotal =this.sale.reduce((acc, val) => acc + val.totalAfterDiscount, 0)
  //     this.totals.subTotal =this.sale.reduce((acc, val) => acc + val.subTotal, 0)
  //     this.totals.totalDiscount =this.sale.reduce((acc, val) => acc + val.totalDiscount, 0)
  //     console.log(' this.totals  ' ,  this.totals )
  //     this.loading =false
  
  
  //     })
  // }
  // .....................................................
  getAllInvoiceHistory() {
    interface customerRef {
      _id: string;
    }
  
    const customerRef: customerRef = { _id: this.customerId }; 
  
    this.invoiceHistory = [];
    this.loading = true; 
  
    // Correctly constructing query parameters
    let queryParams = {
      startDate: this.searchQueryObj.startDate,
      endDate: this.searchQueryObj.endDate,
    };
  
    // Create URLSearchParams to handle query parameters
    const urlSearchParams = new URLSearchParams(queryParams);
  
    // Add customer ID if it exists
    if (this.customerId) {
      urlSearchParams.append('customerRef', customerRef._id);
    }
  
    const apiUrl = `${apiType.sale}?${urlSearchParams.toString()}`;
  
    console.log('queryNew:', apiUrl);
  
    this.genericService.getAllWithQuery(apiUrl)
      .subscribe(
        (result) => {
          console.log('Result:', result);
          this.sale = result;
          this.totals.grandTotal = this.sale.reduce((acc, val) => acc + val.totalAfterDiscount, 0);
          this.totals.subTotal = this.sale.reduce((acc, val) => acc + val.subTotal, 0);
          this.totals.totalDiscount = this.sale.reduce((acc, val) => acc + val.totalDiscount, 0);
          this.totals.deliveryCharges = this.sale.reduce((acc, val) => acc + val.deliveryCharges, 0);
          
          console.log('Totals:', this.totals);
          this.loading = false;
        },
        (error) => {
          console.error('Error fetching invoice history:', error);
          this.loading = false;
        }
      );
  }
  // ....................................................................
  
  
  
  
  
  
  
  
  
  // ......................................................
  
  // getAllInvoiceHistory() {
  //   interface customerRef {
  //     _id: string;
  //   }
  
  //   const customerRef: customerRef = { _id: this.customerId }; 
  
  //   this.invoiceHistory = [];
  //   this.loading = true; 
  
  
  //   let queryParams = `startDate=${startDate}&endDate=${endDate}`;
  //   let queryNew
  //   if (this.customerId) {
  //     queryNew = `customerRef[_id]=${customerRef._id}`;
  //   }
  
  //   console.log('queryNew' , queryNew)
  
  //   const apiUrl = `${apiType.sale}?${queryNew}`;
  
  //   this.genericService.getAllWithQuery(apiUrl)
  //     .subscribe(
  //       (result) => {
  //         console.log('Result:', result);
  //         this.sale = result;
  //         this.totals.grandTotal = this.sale.reduce((acc, val) => acc + val.totalAfterDiscount, 0);
  //         this.totals.subTotal = this.sale.reduce((acc, val) => acc + val.subTotal, 0);
  //         this.totals.totalDiscount = this.sale.reduce((acc, val) => acc + val.totalDiscount, 0);
          
  //         console.log('Totals:', this.totals);
  //         this.loading = false;
  //       },
  //       (error) => {
  //         console.error('Error fetching invoice history:', error);
  //         this.loading = false;
  //       }
  //     );
  // }
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
   areSameDay(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    console.log("d1 and d2 ", d1,'----', d2)
    
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }
  searchQuery(result:any){
  this.loading = true
    this.searchQueryObj = result;
    // console.log('name and date ' , this.searchQueryObj)
    this.getAllInvoiceHistory()
  }
  
  
    
    searchResult(result:any){
      // console.log("result",result);
    this.searchQueryObj = result;
     
    this.amountPayable = this.invoiceHistory.amountPayable
   
  
     
    }
    // printInvoiceHistory() {
    //   window.print();
    // }
    ngAfterViewInit(): void {
  
    }
  
    onSearch(search: any): void {
      let query:any = { };
      let searchTerm = search.term;
      if (searchTerm.trim() !== '') {
          query.name = searchTerm;
       
        this.genericService.getAllWithQuery(apiType.customer,query)
          .subscribe(
            results => {
              this.options = results;
              // console.log('results ', results);
            },
            error => {
              console.error('Error:', error);
            }
          );
      } else {
        this.options = []; // Clear options if search term is empty
      }
    }
    onProductSelect(selectedProduct: any): void {
     
          this.customerId = selectedProduct._id
          //  console.log("selectedProduct",this.customerId);
           this.getAllInvoiceHistory()
  
  
    }
   
  
  
   
   
    printInvoiceHistory(): void {
      // Capture the table and totals section
      const printContent = document.getElementById('invoice-table');
      const totalsContent = document.getElementById('totals-section');
      
      // Open a new window for the print view
      const WindowPrt = window.open('', '', 'width=1200,height=650');
    
      // Define styles including the cross sign
      const style = `
        <style>
          body {
            align-items: center;
            height: 100vh;
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
          }
          h1 {
            text-align: center;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            padding: 8px;
            text-align: left;
          }
          th {
            border-bottom: 1px dotted black;
          }
  
  
  
  .totals {
    width: 100%;
    background-color: #f5f5f5;
     border-top: 1px solid #ccc;
     border-bottom: 1px solid #ccc;
    padding: 15px;
    text-align: center;
    position: relative;
      // display: none; 
  }

  
  .totals .card-body {
    padding: 0;
  }
  
  .totals .row {
    display: flex;
    justify-content: space-between;
  }
  
  .totals .col {
    flex: 1;
    padding: 10px;
  }
  
  /* Print specific styling */
  @media print {
    .totals {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background-color: #f5f5f5;
    
      border-radius: 10px;
      padding: 15px;
      text-align: center;
    }
  }
  
  
  
  
  
  
  
  
  
  
          .table-cell {
            position: relative;
            width: 100px;
            height: 50px;
          }
          .quadrant {
            position: absolute;
            width: 50%;
            height: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
          }
          .top-left {
            top: 0;
            left: 0;
            border-bottom: 1px solid black;
            border-right: 1px solid black;
          }
          .top-right {
            top: 0;
            right: 0;
            border-bottom: 1px solid black;
            border-left: 1px solid black;
          }
          .bottom-left {
            bottom: 0;
            left: 0;
            border-top: 1px solid black;
            border-right: 1px solid black;
          }
          .bottom-right {
            bottom: 0;
            right: 0;
            border-top: 1px solid black;
            border-left: 1px solid black;
          }
          .cross {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 100%;
            height: 100%;
            pointer-events: none;
          }
          .cross::before, .cross::after {
            content: '';
            position: absolute;
            background-color: black;
          }
          .cross::before {
            width: 2px;
            height: 100%;
            left: 50%;
            transform: translateX(-50%);
          }
          .cross::after {
            height: 2px;
            width: 100%;
            top: 50%;
            transform: translateY(-50%);
          }
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      `;
    
      // Inject the table and styles into the print window
      WindowPrt?.document.write(`
        <html>
          <head>
          
            ${style}
          </head>
          <body>
                <h1 style="text-align: center;">AL.FALAH DENTAL LAB</h1>
               <h3 style="text-align: center; margin-top: -20px;">Detail Ledger </h3>
            ${printContent?.outerHTML || ''} <!-- Invoice table with cross signs -->
            ${totalsContent?.outerHTML || ''} <!-- Totals section -->
          </body>
        </html>
      `);
    
      // Finalize the print window
      WindowPrt?.document.close();
      WindowPrt?.focus();
      WindowPrt?.print();
    }
    
    
    
    
  
  
       // ...................................PDF............................................
       excludeButtons:boolean = false
       downloadAsPDF(): void {
        this.excludeButtons = true;
        
        const editButtons = document.querySelectorAll('.btn-edit');
        const deleteButtons = document.querySelectorAll('.btn-delete');
        
        editButtons.forEach((button: HTMLElement) => button.style.display = 'none');
        deleteButtons.forEach((button: HTMLElement) => button.style.display = 'none');
        
        setTimeout(() => {
          const doc = new jsPDF();
          const table = document.getElementById('product-table');
          const heading = document.getElementById('pdf-heading');
          
          if (heading) {
            const textLength = heading.innerText.length;
            const fontSize = 12;
            const pageWidth = doc.internal.pageSize.width;
            const textWidth = textLength * fontSize * 0.26;
            const xPos = (pageWidth - textWidth) / 2;
            
            doc.text(heading.innerText, xPos, 10);
          }
          
          if (table) {
            doc.autoTable({
              html: table,
              startY: 15,
              theme: 'grid',
              styles: {
                fontSize: 8
              }
            });
            
            doc.save('customer_ledger.pdf');
            this.excludeButtons = false;
          } else {
            console.error('Table element not found.');
          }
          
          editButtons.forEach((button: HTMLElement) => button.style.display = '');
          deleteButtons.forEach((button: HTMLElement) => button.style.display = '');
        }, 100);
      }
    }
  
  
  
