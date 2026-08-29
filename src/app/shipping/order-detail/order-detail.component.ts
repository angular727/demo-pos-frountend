import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FbService } from 'src/app/services/fbServices/fbServices';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {


  orderId: any | null = null;
  order: any = null;
  loader: boolean = true;
  status:any

  constructor(private route: ActivatedRoute, private fbService: FbService,) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => this.orderId = params.get('id'));
    this.route.queryParams.subscribe(queryParams => this.status = queryParams['status']);
  
    console.log('Order ID:', this.orderId);
    console.log('Status:', this.status);
  
    this.loader = !!this.orderId;
    if (this.status === 'cancelled') {this.getCancelledOrder()

    }else if(this.status === 'rejected') {
      this.getRejectedOrder()
    } else{
      this.getOrder();
    }
    
    }
  
  
  

  getOrder() {
    this.fbService.getDataById('order', this.orderId).subscribe(
      (data: any) => {
        console.log('Fetched Order:', data);
        this.order = data; 
        this.loader = false;
      },
      (error) => {
        console.error('Error fetching order:', error);
        this.loader = false; // Stop loader even if API fails
      }
    );
  }
  getCancelledOrder() {
    this.fbService.getDataById('canceledOrders', this.orderId).subscribe(
      (data: any) => {
        console.log('Fetched Order:', data);
        this.order = data; 
        this.loader = false;
      },
      (error) => {
        console.error('Error fetching order:', error);
        this.loader = false; // Stop loader even if API fails
      }
    );
  }

  getRejectedOrder() {
    console.log('this.orderId REJECTED' , this.orderId)
    this.fbService.getDataById('rejectedOrders', this.orderId).subscribe(
      (data: any) => {
        console.log('Fetched Order:', data);
        this.order = data; 
        this.loader = false;
      },
      (error) => {
        console.error('Error fetching order:', error);
        this.loader = false; // Stop loader even if API fails
      }
    );
  }
}

