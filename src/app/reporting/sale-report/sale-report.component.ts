import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-sale-report',
  templateUrl: './sale-report.component.html',
  styleUrls: ['./sale-report.component.scss']
})
export class SaleReportComponent implements OnInit {


  reportData: any[] = [];
  columns: any[] = [];
  loading = false;
  filterForm: FormGroup;
  
  reportTypes = [
    { id: 'customerSales', name: 'Customer-wise Sales', 
      columns: ['customerName', 'totalOrders', 'totalAmount', 'totalQuantity', 'averageOrderValue', 'detail'] },
    { id: 'productSales', name: 'Product-wise Sales', 
      columns: ['productName', 'totalQuantitySold', 'totalRevenue', 'averagePrice', 'totalOrders','totalProfit','detail'] },
    { id: 'customerProfit', name: 'Customer-wise Profit', 
      columns: ['customerName', 'totalProfit', 'totalRevenue', 'profitMargin', 'averageProfitPerOrder','detail'] }
  ];

  columnDisplayNames: { [key: string]: string } = {
    customerName: 'Customer Name',
    totalOrders: 'Total Orders',
    totalAmount: 'Total Amount',
    totalQuantity: 'Total Quantity',
    averageOrderValue: 'Avg. Order Value',
    productName: 'Product Name',
    totalQuantitySold: 'Quantity Sold',
    totalRevenue: 'Total Revenue',
    averagePrice: 'Average Price',
    totalProfit: 'Total Profit',
    profitMargin: 'Profit Margin (%)',
    averageProfitPerOrder: 'Avg. Profit/Order',
    detail: 'View Details'
  };

  constructor(
    private genericService: GenericService,
    private fb: FormBuilder,private pupupService:PopupService
  ) {
    this.filterForm = this.fb.group({
      reportType: ['customerSales'],
      startDate: [new Date(new Date().setMonth(new Date().getMonth() - 1))],
      endDate: [new Date()]
    });
  }

  // ngOnInit() {
  //   this.loadReport();

  //   // Subscribe to report type changes to update columns
  //   this.filterForm.get('reportType')?.valueChanges.subscribe(reportType => {
  
  //     this.columns = this.reportTypes.find(r => r.id === reportType)?.columns || [];
     
  //     this.loadReport();
  //   });
  // }
ngOnInit() {
  const defaultReportType = this.filterForm.get('reportType')?.value;
  this.columns = this.reportTypes.find(r => r.id === defaultReportType)?.columns || [];

  this.loadReport();

  this.filterForm.get('reportType')?.valueChanges.subscribe(reportType => {
    this.columns = this.reportTypes.find(r => r.id === reportType)?.columns || [];
    this.loadReport();
  });
}

  loadReport() {
    if (this.filterForm.valid) {
      this.loading = true;
      const reportType = this.filterForm.get('reportType')?.value;
      const {  startDate, endDate } = this.filterForm.value;
  
      this.genericService.getAllWithQuery(apiType.saleReports, { reportType, startDate, endDate }).subscribe(
        {
          next: (res: any) => {
            console.log("report data ",res);
            this.reportData = res.data;
            this.getAllData = res.data;
           
            this.loading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.loading = false;
          }
        }
      )
    }
  }

  formatValue(value: any, column: string): string {

 
    // if (typeof value == 'number') {
    //   if (column.includes('Price') || column.includes('Amount') || column.includes('Revenue') || column.includes('Profit')) {
    //     return `$${value.toFixed(2)}`;
    //   } else if (column.includes('Margin')) {
    //     return `${value.toFixed(2)}%`;
    //   }
    //   console.log("value is ",  value.toLocaleString())
    //   return value.toLocaleString();
    // }
    return value;
  }
  showDetail(product){
     
      const reportType = this.filterForm.get('reportType')?.value;
      if(!reportType) return
    
      const {  startDate, endDate } = this.filterForm.value;
         let query ={
          reportType, 
          startDate, 
          endDate, 
        }
  if(reportType == 'customerProfit' || reportType == 'customerSales') {
        query['customerRef'] = product.customerId
      }else if(reportType == 'productSales'){
        query['productRef'] = product.productId
      }
    this.genericService.getAllWithQuery(apiType.saleReports,query )
    .subscribe({
      next: (res:any)=>{
          if(res?.data){
             console.log("prodcut sale details is: ", res.data)
          }
          const options = { TriggerName: TriggerNames.viewSaleReportDetails, message: 'View Sale', data: res.data }
          this.pupupService.openModal(options.TriggerName, options)
          .subscribe({
            next: (res) => {
              console.log("res is", res)
            }
          })
      }
    })
 
  }


  // search($event){
  //   console.log("search ",$event.target.value)
  //   const searchTerm = $event.target.value;
  //   this.reportData = this.reportData.filter(item => item.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
  //   console.log("reportData ",this.reportData)
  // }


  getAllData:any

  search(value: string): void {
    const searchText = value.trim(); // Remove extra spaces
    if (searchText) {
      console.log('Searching for:', searchText);
      this.reportData = this.getAllData.filter(item => 
        (item.customerName?.toLowerCase().includes(searchText.toLowerCase()) || 
         item.productName?.toLowerCase().includes(searchText.toLowerCase()))
      );
      console.log("reportData ", this.reportData);
    } else {
      console.log('No input provided.');
    }
  }
  

  onBackspace() {
    this.reportData = this.getAllData;
    console.log('Search field cleared');
  }
  



locationData:any 
  onProductSelect(selectedProduct:any,index?): void {
  if(!selectedProduct) return
    // this.editMode = true;
    this.locationData = selectedProduct?.location
       

  }

searchText: string = '';
  options:any=[];
onSearch(value: string): void {
  const searchText = value.trim().toLowerCase();

  if (!searchText) {
    this.reportData = [...this.getAllData];
    return;
  }

  this.reportData = this.getAllData.filter(item =>
    item.customerName?.toLowerCase().includes(searchText) ||
    item.productName?.toLowerCase().includes(searchText)
  );
}


  

}
