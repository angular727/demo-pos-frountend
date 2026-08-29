import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-print-view',
  templateUrl: './print-view.component.html',
  styleUrls: ['./print-view.component.scss']
})
export class PrintViewComponent implements OnInit {

   @Input() data:any;
   addresses:any;

   address:any
  includeDetails: boolean =false
    constructor() { }
    myAddress:any= {
      name:'M.IMRAN',
      ownerName: 'AL-FALAH DENTAL LAB',
      address: 'NEAR PUBJAB COLLEGE',
      address1: 'KHANPUR ROAD',
      phone: '03008774667',
      city: 'RAHIM YAR KHAN'
      }
  numberOfPrints = [];
    ngOnInit(): void {
      console.log("this.message  ", this.data.message)
      this.addresses = this.data.message

      this.includeDetails = this.addresses[0].includeDetails
      console.log("this.includeDetails  ", this.includeDetails)
    
      this.addresses = this.addresses.map((obj) => {
        // Create a new object to avoid modifying the original
        const newObj = { ...obj };
      
        for (const key in newObj) {
          // Check if the value is a string
          if (typeof newObj[key] === "string") {
            newObj[key] = newObj[key].toUpperCase();
          }
        }
      
        return newObj;
      });
  
      console.log("this.addresses  ", this.addresses)
  
      let number = this.addresses[0].numberOfRows;
      for(let i=1;i<=number;i++){
        this.numberOfPrints.push(i);
      }
    
    }
    onPrint() {
      const printContent = document.getElementById('print-content').innerHTML;
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      printWindow.document.open();
      printWindow.document.write(`
        <html>
          <head>
         <title>Addresses</title>
            <style>
              body {
                font-family: Arial, sans-serif;
              }
              .table {
                width: 100%;
                border-collapse: collapse;
              }
              .table, .table th, .table td {
                border: 1px solid black;
              }
              .table th, .table td {
                padding: 8px;
                text-align: center;
              }
              .row {
                display: flex;
                flex-wrap: wrap;
                margin-bottom:1.5rem;
              }
              .col-sm-6 {
                flex: 0 0 50%;
                max-width: 50%;
                box-sizing: border-box;
              }
              .p-2 {
                padding: 0.5rem !important;
              }
              .mx-0 {
                margin-right: 0 !important;
                margin-left: 0 !important;
              }
              .px-0 {
                padding-right: 0 !important;
                padding-left: 0 !important;
              }
              @media print {
                .no-print {
                  display: none;
                }
              }
            </style>
          </head>
          <body>
            ${printContent}
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }
  
