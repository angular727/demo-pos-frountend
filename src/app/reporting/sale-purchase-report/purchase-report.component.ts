import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import jsPDF from 'jspdf';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ReportService } from 'src/app/services/reportService/report-service.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, SalePurchaseReport } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-purchase-report',
  templateUrl: './purchase-report.component.html',
  styleUrls: ['./purchase-report.component.scss']
})
export class PurchaseReportComponent implements OnInit {
         apiEndpoint = apiType.saleReport + '/salePurchaseReport';
         
          columns:any = SalePurchaseReport
          tableId = MenuIds.salePurchaseReport
          extraParams:any={}
          constructor() { }

          ngOnInit(): void {
            
          }
        }
//   queryObj: any = {};
//   showForm = true;
//   apiEPoint = apiType.sale;
//   customerEndPoint = apiType.customer
//   loading: boolean = true;
//   totalSale: any = 0;
//   pdf: any;
//   role: any;
//   sales: any[] = [];
//   currentPage: number = 1;
//   pageSize: number = 20;
//   isLoading: boolean = false;
//   productRef:any = '';
//   productDetails:any
//   salePurchaseReport:any
//   constructor(
//     private genericService: GenericService,
//     private popupService: PopupService,
//     private router: Router,
//     private authService: AuthService,
//     private route:ActivatedRoute,
//     private reportService: ReportService ,
//   ) {}
 
//   fields = [

//     { name: 'orderNo', label: 'invoice No', type: 'number', searchable: true , className:'col-md-2' },
//     { name: 'startDate', label: 'Start Date', type: 'date', className:'col-md-2'  },
//     { name: 'endDate', label: 'End Date', type: 'date', className:'col-md-2' },
//   ];

//   ngOnInit(): void {
  
//     this.userDetail();

//   }
//   getProductDetails(id){
//     this.genericService.getSingle(apiType.product,id).subscribe((data:any)=>{
//       console.log("productDetails is ", data)
//         this.productDetails = data
//     })
//   }
//   userDetail() {
//     this.authService.getUserDetails().subscribe((user: any) => {
//       if (user) {
//         this.role = user.role;
//         this.getSaleList()
//         // console.log('role', this.role);
//       }
//     });
//   }


//   allDataLoaded:any
//   getSaleList() {
//     // if (this.isLoading || this.allDataLoaded) return;

//     this.isLoading = true;
//     this.reportService.getSalePurchaseReport(apiType.saleReport ,this.queryObj ).subscribe({
//       next: (data: any) => {
//        console.log("all sales profit detail",data)
//        this.salePurchaseReport = data
//        this.loading = false;
//       },
//       error: (error: any) => {
//         console.log('error', error);
//         this.isLoading = false;
//       }
//     });
//   }
//   totalProfit(sale){
//     let salePrice  = parseInt(sale.saleDetail[0].salePrice)
//     let purchasePrice  = parseFloat(sale.stockRef?.priceAfterDeliveryCharges || sale.stockRef?.pricePerPiece )
//     let saleQuantity = parseInt(sale.saleDetail[0].saleQuantity)
//       console.log("salePrice,purchasePrice,saleQuantity)", purchasePrice)
//     return (salePrice-purchasePrice)*saleQuantity
//   }
//   onScroll() {
//     const container = document.querySelector('.table-container');
//     if (container) {
//       const threshold = 200; // Threshold to trigger loading more data before reaching the bottom
//       if (container.scrollHeight - container.scrollTop <= container.clientHeight + threshold && !this.isLoading) {
//         this.currentPage++;
//         this.getSaleList();
//       }
//     }
//   }

//   openInvoice(sale: any) {
//     this.generateInvoice(sale);
//   }

//   generateInvoice(invoice: any) {
//     this.genericService.getPdfInvoice(apiType.sale, invoice._id).subscribe((data: any) => {
//       // console.log('invoice pdf data', data);
//       var blob = new Blob([data], { type: 'application/pdf' });
//       this.pdf = URL.createObjectURL(blob);
//       let win: any = window.open(this.pdf, '', 'height=650,width=840');

//       var popupTick = setInterval(() => {
//         if (win.closed) {
//           clearInterval(popupTick);
//           // console.log('window closed!');
//         }
//       }, 500);
//     });
//   }

//   searchQuery(result:any){

//     this.queryObj = {...this.queryObj,...result}

//     this.allDataLoaded = false;
//     this.sales = []
//     this.getSaleList()
//     console.log("search query inside sale history ",this.queryObj);
   
//   }

//   excludeButtons: boolean = false;

//   downloadAsPDF(): void {
//     this.excludeButtons = true;

//     const editButtons = document.querySelectorAll('.btn-edit');
//     const deleteButtons = document.querySelectorAll('.btn-delete');

//     editButtons.forEach((button: HTMLElement) => button.style.display = 'none');
//     deleteButtons.forEach((button: HTMLElement) => button.style.display = 'none');

//     setTimeout(() => {
//       const doc = new jsPDF();
//       const table = document.getElementById('product-table');
//       const heading = document.getElementById('pdf-heading');

//       if (heading) {
//         const textLength = heading.innerText.length;
//         const fontSize = 12;
//         const pageWidth = doc.internal.pageSize.width;
//         const textWidth = textLength * fontSize * 0.26;
//         const xPos = (pageWidth - textWidth) / 2;

//         doc.text(heading.innerText, xPos, 10);
//       }

//       if (table) {
//         doc.autoTable({
//           html: table,
//           startY: 15,
//           theme: 'grid',
//           styles: {
//             fontSize: 8
//           }
//         });

//         doc.save('products.pdf');
//         this.excludeButtons = false;
//       } else {
//         console.error('Table element not found.');
//       }

//       editButtons.forEach((button: HTMLElement) => button.style.display = '');
//       deleteButtons.forEach((button: HTMLElement) => button.style.display = '');
//     }, 100);
//   }


//   detailView(sale){
//     this.popupService.openModal({saleDetail:true},sale)
//     .subscribe({
//       next:(data)=>{
        
//       }
//     })

//   }

// }

