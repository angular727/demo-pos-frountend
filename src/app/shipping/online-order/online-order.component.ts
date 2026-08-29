import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { FbService } from 'src/app/services/fbServices/fbServices';

@Component({
  selector: 'app-online-order',
  templateUrl: './online-order.component.html',
  styleUrls: ['./online-order.component.scss']
})
export class OnlineOrderComponent implements OnInit {
  activeTab: 'active' | 'completed' | 'cancelled' | 'rejected' = 'active';
  searchText: string = ''; // Search ke liye variable
  
  orders: any[] = [];
  cancelledOrders: any[] = [];
  rejected: any[] = [];
  loader: boolean = true;

  constructor(private fbService: FbService, private router: Router,private authService: AuthService) {}

  ngOnInit() {
    // this.loadAllData();

    this.authService.getUserDetails().subscribe(res => {
      console.log('User ID:', res); 
      if (res.name === 'IBGS' || res.name === 'IB _Traders') {
        this.loadAllData();
      }else {
        alert('You are not authorized to view this page.');
        this.router.navigate(['sale/new-sale']);
      }
     
    });
  }

  loadAllData() {
    this.loader = true;
    // Saara data load karna
    this.fbService.getAllData('order').subscribe((data: any) => {
      this.orders = data;
      this.loader = false;
    });

    this.fbService.getAllData('canceledOrders').subscribe((data: any) => {
      this.cancelledOrders = data;
    });

    this.fbService.getAllData('rejectedOrders').subscribe((data: any) => {
      this.rejected = data;
    });
  }

  // SEARCH LOGIC: Filtered data return karne ke liye
  get filteredOrders() {
    let currentList: any[] = [];

    // 1. Tab ke mutabiq list select karein
    if (this.activeTab === 'active') {
      currentList = this.orders.filter(o => o.status === 'Processing' || o.status === 'Shipped');
    } else if (this.activeTab === 'completed') {
      currentList = this.orders.filter(o => o.status === 'Complete');
    } else if (this.activeTab === 'cancelled') {
      currentList = this.cancelledOrders;
    } else if (this.activeTab === 'rejected') {
      currentList = this.rejected;
    }

    // 2. Search filter apply karein (Name ya OrderNo par)
    if (!this.searchText) return currentList;

    const search = this.searchText.toLowerCase();
    return currentList.filter(o => 
      o.name?.toLowerCase().includes(search) || 
      o.orderNo?.toString().includes(search)
    );
  }

  // Action Methods
  onDetail(order: any, status: any) {
    this.router.navigate(['/shipping/orderDetail', order.id], { queryParams: { status: status } });
  }

  onProcessing(order: any) {
    this.fbService.updateData('order', order.id, { status: 'Shipped' }).then(() => {
      order.status = 'Shipped';
    });
  }

  onComplete(order: any) {
    this.fbService.updateData('order', order.id, { status: 'Complete' }).then(() => {
      order.status = 'Complete';
    });
  }

  onStatusChange(order: any, status: any) {
    if (confirm('Are you sure you want to reject this order?')) {
      this.fbService.updateData('order', order.id, { status: 'rejected' }).then(() => {
        this.fbService.addData('rejectedOrders', order).then(() => {
          this.fbService.deleteData('order', order.id);
          this.orders = this.orders.filter(o => o.id !== order.id);
          this.rejected.push(order);
        });
      });
    }
  }

  onDelete(order: any, i: number) {
    const collection = this.activeTab === 'cancelled' ? 'canceledOrders' : 'rejectedOrders';
    if (window.confirm('Are you sure you want to delete this record?')) {
      this.fbService.deleteData(collection, order.id).then(() => {
        if (this.activeTab === 'cancelled') this.cancelledOrders.splice(i, 1);
        else this.rejected.splice(i, 1);
      });
    }
  }

  onEdit(order: any) {
    this.router.navigate(['/sale/new-sale'], { state: { draftItems: order.products } });
  }
}