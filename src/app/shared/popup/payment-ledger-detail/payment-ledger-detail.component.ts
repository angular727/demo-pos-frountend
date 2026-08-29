import { Component, Input, OnInit } from '@angular/core';
import jsPDF from 'jspdf';
import { apiType } from '../../constant/APIEndpoints';
import { GenericService } from 'src/app/services/utilities/generic.service';
import * as moment from 'moment';

@Component({
  selector: 'app-payment-ledger-detail',
  templateUrl: './payment-ledger-detail.component.html',
  styleUrls: ['./payment-ledger-detail.component.scss']
})
export class PaymentLedgerDetailComponent implements OnInit {
  @Input() message: any;
  previousePayable = 0
  balanceCalculation = 0
  
  defaultStartDate = moment().subtract(1, 'months').format("YYYY-MM-DD");
  defaultEndDate =   moment().format("YYYY-MM-DD")
  searchQueryObj:any = {startDate: this.defaultStartDate, endDate:  this.defaultEndDate};
  customerId:any
  amountPayable:any
  loading:boolean = true
    apiEPoint = apiType.customer;
    fields = [
      // { name: 'name', label: 'Customer Name', type: 'text', searchable:true, wholeObject:true },
      { name: 'startDate', label: 'Start Date', type: 'date',  value: this.defaultStartDate},
      { name: 'endDate', label: 'End Date', type: 'date',  value: this.defaultEndDate},
  
    ];
    options:any =[]
    invoiceHistory: any= [];
  
    constructor(private genericService:GenericService ,) {}
  
    ngOnInit(): void {
   
      // console.log("fields-- ",this.fields);
      this.customerId = this.message._id;
      this.getAllInvoiceHistory()
    }
  accountName:any
    getAllInvoiceHistory(){
      if(this.customerId){
        this.searchQueryObj.customerId = this.customerId
      }
      this.invoiceHistory = []
      this.genericService.getAllWithQuery(apiType.reports + '/customerledger', this.searchQueryObj)
       .subscribe(result => {
        if(result){
          let sales = result;
          this.loading =false
          // console.log('sales ' , sales)
          // this.searchResult(sales)
          this.invoiceHistory = sales
          console.log('invoiceHistory' , this.invoiceHistory)
          
         this.accountName = sales[0]?.entityType
  
          this.previousePayable = parseInt(sales[0]?.previousePayable || sales[0]?.debit || 0);
          this.balanceCalculation =  parseInt(sales[0]?.previousePayable || sales[0]?.debit || 0);
          let count =0
          let previouseDate =new Date()
  
         
          this.invoiceHistory= this.invoiceHistory.map(transaction => {
           
            count++
            if(count==1 && transaction?.entityType)  return transaction
            if(transaction.saleDate){
  
          
            var saleDate = new Date(transaction.saleDate);
  
            var createdAt = new Date(transaction.createdAt);
            if (this.areSameDay(saleDate, previouseDate) ) {
            
                  transaction.saleDate = ''
                  console.log("transaction inside sale ", transaction)
            } else {
              previouseDate = saleDate
             
            }
  
          }
            if(transaction.debit){
              this.balanceCalculation += parseInt(transaction.debit) ;
              transaction.balance =  this.balanceCalculation
            }else if(transaction.credit){
              this.balanceCalculation -= parseInt(transaction.credit) ;
              transaction.balance =  this.balanceCalculation
            }
              else{
              transaction?.saleRef?.forEach((product:any) => {
                let totalPrice = parseInt(product.totalPrice) || 0
                if(totalPrice>0){
                  // console.log('typeof totalPrice' , typeof totalPrice)
                  this.balanceCalculation +=  totalPrice;
                product.balance =  this.balanceCalculation
                }
              })
            
            }
              
              
         
           
            return transaction;
          })
        }
  
        })
    }
  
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
  
      const printContent = document.getElementById('invoice-table');
      const WindowPrt = window.open('', '', 'width=1200,height=650');
         // Extract dynamic data
    const startDate = this.searchQueryObj.startDate;
    const endDate = this.searchQueryObj.endDate;
      const style = `
        <style>
          body {
            align-items: center;
            height: 100vh;
            margin: 0;
            padding:0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
         
          }
          th, td {
            padding: 8px;
            text-align: left;
            //  border-top: 1px solid black
          }
          th{
          border-bottom: 1px dotted black
          }
        .text-end {
          text-align: right;
        }
        .date-range {
          margin-bottom: 10px;
         
        }
          .hr{
            border-bottom: 1px dotted black
          }
  .print-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-family: Arial, sans-serif; 
        font-size: 16px;
        line-height: 1.5;
          border-bottom: 1px dotted black
        padding: 0; 
    }
    .account-name, .opening-balance {
        margin: 0; 
         margin-top: -20px; 
         margin-bottom: -20px; 
    }
    .opening-balance {
        text-align: right;
        color:#0000cc;
    }

hr{
   margin: 0; 
        padding: 0; 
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
            font-size: 12px; /* Adjust font size as needed */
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
            background-color: black; /* Adjust color as needed */
          }
  
          .cross::before {
            width: 2px; /* Adjust thickness as needed */
            height: 100%;
            left: 50%;
            transform: translateX(-50%);
          }
  
          .cross::after {
            height: 2px; /* Adjust thickness as needed */
            width: 100%;
            top: 50%;
            transform: translateY(-50%);
          }
  
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .cross::before, .cross::after {
              background-color: black !important; /* Ensure color is printed */
            }
          }
                       @page {
        size: auto;
        margin: 5mm;
      }
        </style>
      `;
      WindowPrt?.document.write(`
  <html>
    <head>
      <h1 style="text-align: center;">AL.FALAH DENTAL LAB</h1>
      <h4 style="text-align: center; margin-top: -20px;">Payment Ledger </h4>
      ${style}
    </head>
    <body>
      ${printContent?.outerHTML || ''}
    </body>
  </html>
`);

      WindowPrt?.document.close();
      WindowPrt?.focus();
      WindowPrt?.print();
      // WindowPrt?.close();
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
  
  
  
  
