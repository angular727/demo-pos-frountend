import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import * as moment from 'moment';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  title = 'ng2-charts-demo';
  dateForm:any;
  queryObj:any = {}
  lineChartLabels: string[] = []; 
  public tableData: any[] = [
    { category: 'Category 1', value: 100 },
    { category: 'Category 2', value: 200 },
    { category: 'Category 3', value: 300 },
    { category: 'Category 4', value: 400 },
    { category: 'Category 5', value: 500 }
  ];
  totalSale:number = 0
  totalPurchase:number = 0
  showSaleChart = false
  totalExpense:number = 0
  netProfit:number = 0;

  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [
    
    ],
    datasets: [
      {
        data: [ ],
        label: 'Series A',
        // fill: true,
        tension: 0.3,
        borderColor: '#378CE7',
        borderWidth: 1,
        // backgroundColor: 'rgba(255,0,0,0.3)'
      }
    ]
  };


  public lineChartOptions: ChartOptions<'line'> = {
    responsive: false
  };
  public lineChartLegend = true;

  constructor( private genericService:GenericService, private fb: FormBuilder) { }


  count:any
    ngOnInit(): void {
      this.dateForm= this.fb.group({
        startDate:[moment().subtract(1, 'month').format('YYYY-MM-DD'), [Validators.required]],
        endDate:[moment().add(1, 'days').format('YYYY-MM-DD'), [Validators.required]],
      })
      this.queryObj['startDate'] = this.dateForm.value.startDate;
      this.queryObj['endDate'] = this.dateForm.value.endDate;
    this.getAllCounts()
    this.getSale()
   
    }
  
    vendorBreakDown:any
    
getAllCounts(){
  this.genericService.getAllWithQuery(apiType.counts +'/totalcounts', this.queryObj).subscribe(
    {
      next: (data:any) => {
        // console.log('data' , data)
        this.count = data;
        // console.log('this. sale' , this.sales)
        // this.totalSale = data;
        // this.loading=false
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}


getSale(){
  this.genericService.getAllWithQuery(apiType.counts + '/salebydate', this.queryObj).subscribe(
    {
      next: (data:any) => {
        //data is an array of object
       
        
      this.lineChartData.labels = data.map((item:any)=> new Date(item.date).toLocaleDateString('en-US'))
      this.lineChartData.datasets[0].data =  data.map((item:any)=> item.totalAmount)
      this.showSaleChart = true
      this.getTotalSale()
      this.getTotalPurchase()
      this.getTotalExpense()
      this.getTotalProfit()
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}




getTotalSale(){
  this.genericService.getAllWithQuery(apiType.saleReport + '/totalsale', this.queryObj).subscribe(
    {
      next: (data:any) => {
          this.totalSale = data[0]?.totalSales
         
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}
getTotalPurchase(){
  this.genericService.getAllWithQuery(apiType.saleReport + '/totalpurchase', this.queryObj).subscribe(
    {
      next: (data:any) => {
          this.totalPurchase = data[0]?.totalPurchase +data[0]?.totalDelivery
         
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}
getTotalExpense(){
  this.genericService.getAllWithQuery(apiType.expenseReport + '/totalexpense', this.queryObj).subscribe(
    {
      next: (data:any) => {
          this.totalExpense = data[0]?.totalExpenses
          console.log('this. totalExpenses' , data)
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}

getTotalProfit(){
  this.genericService.getAllWithQuery(apiType.saleReport + '/productwiseprofit', this.queryObj).subscribe(
    {
      next: (data:any) => {
        this.netProfit = data?.data.reduce((a:any, b:any) => a + b.totalProfit, 0)
          // this.netProfit = data[0]?.totalOverallProfit
          console.log('this. totalOverallProfit ' , this.netProfit)
      },
      error: (error:any) => {
        console.log("error",error);
      }
    })
}

    onDateFilterSelected(){
  
      this.queryObj['startDate'] = this.dateForm.value.startDate;
      this.queryObj['endDate'] = this.dateForm.value.endDate;
      this.getSale()
      this.getAllCounts();
    }
  // ---------------------------------------------------
  barchart2 = {
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{
      label: 'Sales Percent',
      data: [10, 60, 30, 90, 60, 120, 90.150],
      backgroundColor: 'rgba(64, 162, 227, 0.5)',
      borderColor: '#211C6A',
      borderWidth: 1,
      borderRadius: 20
    }]
  };
  
  barChartOptions = {
    scales: {
      x: {
        barThickness: 0.3 // set main bar width to 0.5
      }
    }
  };
  // ---------------------3 graph-----------------
  graphData = {
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{
      label: 'Sales Percent',
      data: [10, 60, 30, 90, 60, 120, 90.150],
      backgroundColor: 'rgba(54, 162, 235, 0.5)', 
      borderColor: '#211C6A',
      borderWidth: 1 
    }]
  };
  
  lineChart = {
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{
      label: 'Sales Percent',
      data: [10, 60, 30, 90, 60, 120, 90.150],
      backgroundColor: '#378CE7', 
      borderColor: '#1D24CA',
      // fill:true,
      // tension: 0.5,
    }]
  };
  lineOptions: any = {
    scales: {
      x: {
        grid: {
          display: true // Hide x-axis grid lines
        }
      },
      y: {
        grid: {
          display: false // Hide y-axis grid lines
        }
      }
    }
  };
  
  
  barchart = {
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{
      label: 'Sales Percent',
      data: [10, 60, 30, 90, 60, 120, 90.150],
      tension:0.5,
      borderWidth: 1,
      backgroundColor: 'rgba(64, 162, 227, 0.5)', 
      fill:true,
    }]
  };

    barChartData = {
      labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{
      label: 'Sales Percent',
      data: [10, 60, 30, 90, 60, 120, 90.150],
      tension:0.5,
      borderColor: 'rgba(75, 95, 254, 0.8)', 
      // fill:true,
      borderWidth: 1,
        backgroundColor: '#40A2E3',  // Set border width for bars
        borderRadius: 10 // Set border radius for bars
      }]
    };




  
}
