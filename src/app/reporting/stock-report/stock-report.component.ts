import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { InventoryCoulumns, MenuIds, StockReportColumns } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-stock-report',
  templateUrl: './stock-report.component.html',
  styleUrls: ['./stock-report.component.scss']
})
export class StockReportComponent implements OnInit {

 
reportData: any[] = [];
  totals: any = {};
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  ordering = 'asc'; // 'asc' or 'desc'
  columns:any = StockReportColumns
  tableId = MenuIds.stockReport
  extraParams:any={}
  
apiEndpoint = apiType.stockReport;
  constructor() {}

  ngOnInit(): void {
    
  }
onDataFound(data){
  console.log("data", data)
  this.reportData = data.results;
  this.totalItems = data.count;
  this.totalPages = Math.ceil(this.totalItems / this.pageSize);
  this.totals = data.totals || {};
}
}