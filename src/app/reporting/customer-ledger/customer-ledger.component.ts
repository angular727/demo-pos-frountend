import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { CustomerLedger, MenuIds } from 'src/app/shared/constant/columns';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}
@Component({
  selector: 'app-customer-ledger',
  templateUrl: './customer-ledger.component.html',
  styleUrls: ['./customer-ledger.component.scss']
})
export class CustomerLedgerComponent implements OnInit {
    apiEndpoint = apiType.customerLedger;
   
    columns:any = CustomerLedger
    tableId = MenuIds.customerLedger
    extraParams:any={}
    // options:any={showButton:true, buttonText:'Add Product',triggerName: TriggerNames.addProduct , message: 'Add Product'}
    constructor() { }
    ngOnInit(): void {
      
    }
  }

//   showForm =false;
//   role:any
//   loading:boolean =true;
//   queryObj = {}
//   searchQueryObj = {}
//   constructor( private popupService:PopupService, private router: Router, private genericService:GenericService 
//     , private authService:AuthService,) { }
// customers:any =[]
 
//   ngOnInit(): void {
//     this.userDetail();
//     this.fetchCustomers();
//     // this.getAllCustomer()
//       }
//       getAllCustomer(){
//         this.genericService.getPaginatedWithQuery(apiType.customerLedger, 500, 1,  this.searchQueryObj).subscribe(
//           {
//             next: (data:any) => {
//           this.customers = data?.customers;
//           this.loading = false
//             },
//             error: (error:any) => {
//               console.log("error",error);
//             }
//           })
//       }
//       onBtnClick(action,product?){
//         let data:any = {}
//           if(action=='add'){
//             data.action = 'Add Customer'
//           }else if(action=='edit'){
//             data.action = 'Edit Customer'
//           }
//           data.product = product;
//           this.popupService.openModal({addCustomer:true},data.action,data.product)
//           .subscribe((result:any) => {
//           if(result){
//             // console.log("category created successfully",data);
//             this.getAllCustomer()
//           }
//           })
//         }

//         // onViewLedger(customer){
//         // //  this.reportPopupService.openModal({customerDetailLedger:true},customer)


//         // }
//           onViewLedger(action,product?){
//             const options={triggerName: TriggerNames.customerLedgerDetail , message: product , action:"view"}
//            this.popupService.openModal(options.triggerName , options)
//            .subscribe({
//              next:(res)=>{
//                console.log("res is",res)
//              }
//            })
//           }
//         onViewAPayment(customer){
//          this.popupService.openModal({customerPaymentHistory:true},customer)

//         }
        
       
//         apiEPoint = apiType.customer;
//         fields = [
//           { name: 'name', label: 'Customer Name', type: 'text', searchable:true},
//           // { name: 'email', label: 'Customer email', type: 'email'  },
//           { name: 'phone', label: 'Customer Phone', type: 'number', searchable:true  },

//         ];

//       searchQuery(result:any){
//         this.searchQueryObj = result;
//         this.getAllCustomer()
//       }

//      onDeleteCustomer(customer: any) {
//           const confirmDelete = confirm('Are you sure you want to delete this?');
//           if (confirmDelete) {
//             this.genericService.deleteSingle(this.apiEPoint,customer._id)
//               .subscribe(() => {
//                 this.customers = this.customers.filter(c => c.id !== customer._id);
//                 alert('Deleted successfully.');
//               }, (error) => {
//                 console.error('Error deleting:', error);
//                 alert('Failed to delete. Please try again later.');
//               });
//           }
//         }



//         userDetail() {
//           this.authService.getUserDetails()
//             .subscribe((user: any) => {
//               if (user) {
//                 this.role = user.role;
//                 // console.log('role', this.role);
//               }
//             });
//         }
//         customerDebitCredit(customer){
//          let remainig =  customer.amountPayable - customer.amountAdvanced;
//          if(remainig < 0){
//            return Math.abs(remainig) + ' CR'
//          }else{
//            return remainig + ' DR'
//          }

//         }
//         ngOnDestroy(): void {
//           this.fields = []
//         }
//         printInvoiceHistory(): void {
  
//           const printContent = document.getElementById('product-table');
//           const WindowPrt = window.open('', '', 'width=1200,height=650');
  
//           const style = `
//             <style>
//               body {
//                 align-items: center;
//                 height: 100vh;
//                 margin: 0;
//               }
//               table {
//                 width: 100%;
//                 border-collapse: collapse;
//               }
//               th, td {
//                 padding: 8px;
//                 text-align: left;
//               }
//               .table-cell {
//                 position: relative;
//                 width: 100px; /* Adjust the size as needed */
//                 height: 50px; /* Adjust the size as needed */
//               }
      
//               .quadrant {
//                 position: absolute;
//                 width: 50%;
//                 height: 50%;
//                 display: flex;
//                 align-items: center;
//                 justify-content: center;
//                 font-size: 12px; /* Adjust font size as needed */
//               }
      
//               .top-left {
//                 top: 0;
//                 left: 0;
//                 border-bottom: 1px solid black;
//                 border-right: 1px solid black;
//               }
      
//               .top-right {
//                 top: 0;
//                 right: 0;
//                 border-bottom: 1px solid black;
//                 border-left: 1px solid black;
//               }
      
//               .bottom-left {
//                 bottom: 0;
//                 left: 0;
//                 border-top: 1px solid black;
//                 border-right: 1px solid black;
//               }
      
//               .bottom-right {
//                 bottom: 0;
//                 right: 0;
//                 border-top: 1px solid black;
//                 border-left: 1px solid black;
//               }
      
//               .cross {
//                 position: absolute;
//                 top: 50%;
//                 left: 50%;
//                 transform: translate(-50%, -50%);
//                 width: 100%;
//                 height: 100%;
//                 pointer-events: none;
//               }
      
//               .cross::before, .cross::after {
//                 content: '';
//                 position: absolute;
//                 background-color: black; /* Adjust color as needed */
//               }
      
//               .cross::before {
//                 width: 2px; /* Adjust thickness as needed */
//                 height: 100%;
//                 left: 50%;
//                 transform: translateX(-50%);
//               }
      
//               .cross::after {
//                 height: 2px; /* Adjust thickness as needed */
//                 width: 100%;
//                 top: 50%;
//                 transform: translateY(-50%);
//               }
      
//               @media print {
//                 body {
//                   -webkit-print-color-adjust: exact;
//                   print-color-adjust: exact;
//                 }
//                .no-print{
//                display: none;
//                }
//               }
//             </style>
//           `;
//           WindowPrt?.document.write(`
//             <html>
//             <head>
//          <h1 style="text-align: center;">AL.FALAH DENTAL LAB</h1>

//                 ${style}
//             </head>
//             <body>
//                 ${printContent?.outerHTML || ''}
//             </body>
//         </html>
//           `);
//           WindowPrt?.document.close();
//           WindowPrt?.focus();
//           WindowPrt?.print();
//           // WindowPrt?.close();
//       }
//         excludeButtons:boolean = false
//         downloadAsPDF(): void {
//          this.excludeButtons = true;
         
//          const editButtons = document.querySelectorAll('.btn-detail');
//          const deleteButtons = document.querySelectorAll('.btn-delete');
         
//          editButtons.forEach((button: HTMLElement) => button.style.display = 'none');
//          deleteButtons.forEach((button: HTMLElement) => button.style.display = 'none');
         
//          setTimeout(() => {
//            const doc = new jsPDF();
//            const table = document.getElementById('product-table');
//            const heading = document.getElementById('pdf-heading');
           
//            if (heading) {
//              const textLength = heading.innerText.length;
//              const fontSize = 12;
//              const pageWidth = doc.internal.pageSize.width;
//              const textWidth = textLength * fontSize * 0.26;
//              const xPos = (pageWidth - textWidth) / 2;
             
//              doc.text(heading.innerText, xPos, 10);
//            }
           
//            if (table) {
//              doc.autoTable({
//                html: table,
//                startY: 15,
//                theme: 'grid',
//                styles: {
//                  fontSize: 8
//                }
//              });
             
//              doc.save('customer_ledger.pdf');
//              this.excludeButtons = false;
//            } else {
//              console.error('Table element not found.');
//            }
           
//            editButtons.forEach((button: HTMLElement) => button.style.display = '');
//            deleteButtons.forEach((button: HTMLElement) => button.style.display = '');
//          }, 100);
//        }
//       //  .......................................................
//       tableloading: boolean = false;
//       currentPage: number = 1; 
//       pageSize: number = 30; 
//       totalPages: number = 1;
//       pages: number[] = [];
//       visiblePages: (number | string)[] = [];
//       nextPage(): void {
//         if (this.currentPage < this.totalPages) {
//           this.currentPage++;
//           this.fetchCustomers();
//         }
//       }
    
//       prevPage(): void {
//         if (this.currentPage > 1) {
//           this.currentPage--;
//           this.fetchCustomers();
//         }
//       }

//       fetchCustomers(): void {
//         this.tableloading = true;
//         this.genericService.getPaginatedWithQuery(apiType.customerLedger, this.pageSize, this.currentPage,  this.searchQueryObj).subscribe(
//           {
//             next: (data:any) => {
//               this.totalPages = data?.totalPages;
//           this.customers = data?.customers;
//           this.updateVisiblePages();
//           this.loading = false
//           this.tableloading = false
//           console.log("customer ",  this.customers)
//           console.log("customer ",  this.customers.length)

//             },
//             error: (error:any) => {
//               console.log("error",error);
//             }
//           });
        
     
//       }
//       goToPage(page: any) {
//         this.currentPage = page;
//         this.fetchCustomers();
//       }


//       updateVisiblePages() {
//         const totalVisible = 3; 
//         const sidePages = totalVisible - 1;
//         const pages: (number | string)[] = [];
      
//         if (this.totalPages <= 6) {
//           // Show all pages if total pages <= 6
//           for (let i = 1; i <= this.totalPages; i++) {
//             pages.push(i);
//           }
//         } else {
//           // Handle ellipsis and dynamic pagination
//           if (this.currentPage <= 3) {
//             // First few pages
//             for (let i = 1; i <= 3; i++) {
//               pages.push(i);
//             }
//             pages.push('...');
//             for (let i = this.totalPages - 2; i <= this.totalPages; i++) {
//               pages.push(i);
//             }
//           } else if (this.currentPage > this.totalPages - 3) {
//             // Last few pages
//             for (let i = 1; i <= 2; i++) {
//               pages.push(i);
//             }
//             pages.push('...');
//             for (let i = this.totalPages - 2; i <= this.totalPages; i++) {
//               pages.push(i);
//             }
//           } else {
//             // Middle pages
//             pages.push(1, '...');
//             for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) {
//               pages.push(i);
//             }
//             pages.push('...', this.totalPages);
//           }
//         }
      
//         this.visiblePages = pages;
//       }
// }

