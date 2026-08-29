import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-sale-report-today',
  templateUrl: './sale-report-today.component.html'
})
export class SaleReportTodayComponent implements OnInit {
  filterForm!: FormGroup;
  allData: any[] = [];
  filteredData: any[] = [];
  searchTerm: string = '';
  page: number = 1;
  pageSize: number = 2000;
  loading: boolean = false;
   userRole:any;
  constructor(private fb: FormBuilder, private genericService: GenericService , private aut: AuthService) { }

  ngOnInit(): void {
    this.getuserRole();
    const today = new Date();
    const ngbToday: NgbDateStruct = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
    this.filterForm = this.fb.group({
      startDate: [ngbToday, Validators.required],
      endDate: [ngbToday, Validators.required]
    });
    this.loadReport();
  }

  getuserRole(){
     this.userRole = this.aut.getUserRole();
     console.log(this.userRole);
  } 

  formatDate(date: NgbDateStruct): string {
    return `${date.year}-${date.month}-${date.day}`;
  }


loadReport() {
  if (this.filterForm.valid) {
    this.loading = true;
    const { startDate, endDate } = this.filterForm.value;
    const reportDate = this.formatDate(endDate);

    const query = { 
      reportType: 'productSales', 
      startDate: this.formatDate(startDate), 
      endDate: this.formatDate(endDate) 
    };

    // Yahan check ho raha hai ke Admin hai ya Simple User
    const apiCall = this.userRole === 'admin' 
      ? this.genericService.getAllWithQueryForAdmin(apiType.saleReports, query)
      : this.genericService.getAllWithQuery(apiType.saleReports, query);

    apiCall.subscribe({
      next: (res: any) => {
        this.allData = (res.data || []).map((item: any) => {
          let manualRevenue = 0;
          let manualCost = 0;
          let manualDiscount = 0;

          const pId = (item.saleDetail && item.saleDetail[0]?.productId) || item.productId || 'N/A';

          if (item.saleDetail && item.saleDetail.length > 0) {
            item.saleDetail.forEach((detail: any) => {
              const qty = detail.saleQuantity || 0;
              const sPrice = detail.salePrice || 0;
              const uPrice = detail.batchDetails?.unitPrice || 0; 
              
              manualRevenue += (qty * sPrice);
              manualCost += (qty * uPrice); 
              manualDiscount += (detail.saleDiscount || 0);
            });
          }

          return {
            ...item,
            createdAt: reportDate, 
            productId: pId,
            totalRevenue: manualRevenue,
            totalCost: manualCost, 
            totalProfit: manualRevenue - manualCost,
            totalDiscount: manualDiscount,
            netProfit: (manualRevenue - manualCost) - manualDiscount
          };
        });

        this.applyFilter();
        this.loading = false;
      },
      error: (err: any) => { 
        this.loading = false; 
        console.error("Error loading report:", err);
      }
    });
  }
}
// --- Getters for Totals ---
get totalCostSum() { 
  return this.filteredData.reduce((acc, curr) => acc + (curr.totalCost || 0), 0); 
}


applyFilter() {
  const term = this.searchTerm.toLowerCase();
  this.filteredData = this.allData.filter(item => 
    item.productName.toLowerCase().includes(term) || 
    (item.productId && item.productId.toString().includes(term)) 
  );
  this.page = 1;
}

  // --- Getters for Totals ---
  get totalOrdersSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalOrders || 0), 0); }
  get totalQtySum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalQuantitySold || 0), 0); }
  get totalRevenue() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalRevenue || 0), 0); }
  get totalProfit() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalProfit || 0), 0); }
  get totalDiscountSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalDiscount || 0), 0); }
  get totalNetProfit() { return this.filteredData.reduce((acc, curr) => acc + (curr.netProfit || 0), 0); }

  exportToExcel() {
    if (this.filteredData.length === 0) return;
    const reportToExport = this.filteredData.map(item => ({
      'Product ID': item.productId,
      'Product Name': item.productName,
      'Orders': item.totalOrders,
      'Qty Sold': item.totalQuantitySold,
      'Purchase Cost': item.totalCost,
      'Avg Price': item.averagePrice,
      'Revenue': item.totalRevenue,
      'Gross Profit': item.totalProfit,
      'Discount': item.totalDiscount,
      'Net Profit': item.netProfit,
      'Date': item.createdAt
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportToExport);
    const workbook: XLSX.WorkBook = { Sheets: { 'Report': worksheet }, SheetNames: ['Report'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveAsExcelFile(excelBuffer, 'Sale_Report_' + this.formatDate(this.filterForm.value.startDate));
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, fileName + '_export_' + new Date().getTime() + '.xlsx');
  }


  
}


















// import { Component, OnInit } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
// import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';
// import { GenericService } from 'src/app/services/utilities/generic.service';
// import { AuthService } from 'src/app/services/auth/auth.service';

// @Component({
//   selector: 'app-sale-report-today',
//   templateUrl: './sale-report-today.component.html'
// })
// export class SaleReportTodayComponent implements OnInit {
//   filterForm!: FormGroup;
//   allData: any[] = [];
//   filteredData: any[] = [];
//   searchTerm: string = '';
//   page: number = 1;
//   pageSize: number = 2000;
//   loading: boolean = false;
//   userRole: any;

//   constructor(private fb: FormBuilder, private genericService: GenericService, private aut: AuthService) { }

//   ngOnInit(): void {
//     this.getuserRole();
//     const today = new Date();
//     const ngbToday: NgbDateStruct = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
//     this.filterForm = this.fb.group({
//       startDate: [ngbToday, Validators.required],
//       endDate: [ngbToday, Validators.required]
//     });
//     this.loadReport();
//   }

//   getuserRole() {
//     this.userRole = this.aut.getUserRole();
//   }

//   formatDate(date: NgbDateStruct): string {
//     return `${date.year}-${date.month}-${date.day}`;
//   }

//   loadReport() {
//     if (this.filterForm.valid) {
//       this.loading = true;
//       const { startDate, endDate } = this.filterForm.value;
//       const reportDate = this.formatDate(endDate);

//       const query = {
//         reportType: 'productSales',
//         startDate: this.formatDate(startDate),
//         endDate: this.formatDate(endDate)
//       };

//       const apiCall = this.userRole === 'admin'
//         ? this.genericService.getAllWithQueryForAdmin(apiType.saleReports, query)
//         : this.genericService.getAllWithQuery(apiType.saleReports, query);

//       apiCall.subscribe({
//         next: (res: any) => {
//           this.allData = (res.data || []).map((item: any) => {
//             let manualRevenue = 0;
//             let manualCost = 0;
//             let manualDiscount = 0;

//             const pId = (item.saleDetail && item.saleDetail[0]?.productId) || item.productId || 'N/A';

//             if (item.saleDetail && item.saleDetail.length > 0) {
//               item.saleDetail.forEach((detail: any) => {
//                 const qty = detail.saleQuantity || 0;
//                 const sPrice = detail.salePrice || 0;
//                 const uPrice = detail.batchDetails?.unitPrice || 0;

//                 manualRevenue += (qty * sPrice);
//                 manualCost += (qty * uPrice);
//                 manualDiscount += (detail.saleDiscount || 0);
//               });
//             }

//             return {
//               ...item,
//               createdAt: reportDate,
//               productId: pId,
//               totalRevenue: manualRevenue,
//               netRevenue: manualRevenue - manualDiscount, // Yeh column Cash Received se match karega
//               totalCost: manualCost,
//               totalProfit: manualRevenue - manualCost,
//               totalDiscount: manualDiscount,
//               netProfit: (manualRevenue - manualCost) - manualDiscount
//             };
//           });

//           this.applyFilter();
//           this.loading = false;
//         },
//         error: (err: any) => {
//           this.loading = false;
//           console.error("Error loading report:", err);
//         }
//       });
//     }
//   }

//   applyFilter() {
//     const term = this.searchTerm.toLowerCase();
//     this.filteredData = this.allData.filter(item =>
//       item.productName.toLowerCase().includes(term) ||
//       (item.productId && item.productId.toString().includes(term))
//     );
//     this.page = 1;
//   }

//   // --- Getters for Totals ---
//   get totalOrdersSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalOrders || 0), 0); }
//   get totalQtySum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalQuantitySold || 0), 0); }
//   get totalCostSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalCost || 0), 0); }
//   get totalRevenueSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalRevenue || 0), 0); }
//   get totalNetRevenueSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.netRevenue || 0), 0); } // New Getter
//   get totalProfitSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalProfit || 0), 0); }
//   get totalDiscountSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.totalDiscount || 0), 0); }
//   get totalNetProfitSum() { return this.filteredData.reduce((acc, curr) => acc + (curr.netProfit || 0), 0); }

//   exportToExcel() {
//     if (this.filteredData.length === 0) return;
//     const reportToExport = this.filteredData.map(item => ({
//       'Product ID': item.productId,
//       'Product Name': item.productName,
//       'Orders': item.totalOrders,
//       'Qty Sold': item.totalQuantitySold,
//       'Purchase Cost': item.totalCost,
//       'Avg Price': item.averagePrice,
//       'Gross Revenue': item.totalRevenue,
//       'Net Sale (Cash)': item.netRevenue,
//       'Gross Profit': item.totalProfit,
//       'Discount': item.totalDiscount,
//       'Net Profit': item.netProfit,
//       'Date': item.createdAt
//     }));

//     const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportToExport);
//     const workbook: XLSX.WorkBook = { Sheets: { 'Report': worksheet }, SheetNames: ['Report'] };
//     const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
//     this.saveAsExcelFile(excelBuffer, 'Sale_Report_' + this.formatDate(this.filterForm.value.startDate));
//   }

//   private saveAsExcelFile(buffer: any, fileName: string): void {
//     const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
//     saveAs(data, fileName + '_export_' + new Date().getTime() + '.xlsx');
//   }
// }