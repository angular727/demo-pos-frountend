import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReportService } from 'src/app/services/reportService/report-service.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, ProductProfit } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-poduct-profit',
  templateUrl: './poduct-profit.component.html',
  styleUrls: ['./poduct-profit.component.scss']
})
export class PoductProfitComponent implements OnInit {
        apiEndpoint = apiType.saleReport+'/productwiseprofit';
       
        columns:any = ProductProfit
        tableId = MenuIds.productProfit
        extraParams:any={}
        constructor() { }
        ngOnInit(): void {
          
        }
      }
//   options:any=[];
//   constructor( 
//     private reportService: ReportService ,
//      private router:Router, private genericService:GenericService) { }
//   apiEPoint = apiType.sale
//   products:any =[]
//   loading: boolean = true
//   ngOnInit(): void {
//     this.reportService.getAllProductProfit (apiType.saleReport)
//     .subscribe({
//       next: (res) => {
//         this.products = res
//         this.loading = false
//         console.log("selected product ",res);
//       },
//       error: (err) => {
//         console.log("error ",err);
//       }
//     })
   
//   }
//   fields = [
 
//     { name: 'startDate', label: 'Start Date', type: 'date',  },
//     { name: 'endDate', label: 'End Date', type: 'date',  },
//   ];
//   onSearch(search: any): void {
//     let query:any = { };
//     let searchTerm = search.term;
//     if (searchTerm.trim() !== '') {
//         query.name = searchTerm;
     
//       this.genericService.getAllWithQuery(apiType.product,query)
//         .subscribe(
//           results => {
//             this.options = results;
//             console.log('results ', results);
//           },
//           error => {
//             console.error('Error:', error);
//           }
//         );
//     } else {
//       this.options = []; // Clear options if search term is empty
//     }
//   }

//   onProductSelect(selectedProduct: any): void {
  
//     this.reportService.getSingleProductProfit(apiType.saleReport , selectedProduct._id, )
//     .subscribe({
//       next: (res) => {
//         this.products = res
//         console.log("selected product ",res);
//       },
//       error: (err) => {
//         console.log("error ",err);
//       }
//     })
//   }

//   saleDetail(product){
//     console.log("product is ",product)
//     this.router.navigate(['report/profitDetail', product.productDetails._id]);
//   }
//   searchQuery(result:any){


//     // this.queryObj = {...this.queryObj,...result}

//     // this.allDataLoaded = false;
//     // this.sales = []
//     // this.getSaleList()
//     // console.log("search query inside sale history ",this.queryObj);
   
//   }
// }


