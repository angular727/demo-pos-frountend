import { Component, OnInit } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { UserService } from 'src/app/services/users/user.service';
import { first } from 'rxjs/operators'; // Ye import zaroor karein
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-daily-stock-report',
  templateUrl: './daily-stock-report.component.html',
  styleUrls: ['./daily-stock-report.component.scss']
})
export class DailyStockReportComponent implements OnInit {
  searchTerm: string = '';
  filterType: string = 'all'; // Default filter
  startDate: NgbDateStruct;
  allusers:any[]=[];
  endDate: NgbDateStruct;
  currentUserId: string = ''; // User ID store karne ke liye variable
  stockData: any[] = []; 
  summary: any = { opening: 0, added: 0, sold: 0, amount: 0, closing: 0 }; 

  loading: boolean = false;       
  loadingMore: boolean = false;   
  page: number = 1;
  limit: number = 20;
  hasMore: boolean = true;        

  constructor(private genericService: GenericService, private authService: AuthService,private UserService: UserService ) {}

  // ngOnInit(): void {
  //   this.getAllUsers();
 
  //   this.authService.getUserId().subscribe({
  //     next: (userId: string) => {
  //       if (userId) {
  //         this.currentUserId = userId;
  //         const today = new Date();
  //         this.startDate = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  //         this.endDate = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
          
  //         this.getStockSummary(true); 
  //       }
  //     }
  //   });
  // }
ngOnInit(): void {
  this.getAllUsers();
  this.authService.getUserId().pipe(first()).subscribe({
    next: (userId: string) => {
      if (userId) {
        this.currentUserId = userId; 
        const today = new Date();
        this.startDate = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
        this.endDate = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
        // this.getStockSummary(true); 
        this.getStockSummary(true, userId);
      }
    }
  });
}

getAllUsers() {
  this.UserService.getAllUsers().subscribe({
    next: (res: any) => {
      this.allusers = Array.isArray(res) ? res : (res.data || []);
      console.log("Users List Check:", this.allusers); 
    }
  });
}

// onUserChange() {
//   this.onSearch(); 
// }
onUserChange() {
    // Direct currentUserId pass kar rahe hain
    this.getStockSummary(true, this.currentUserId); 
  }

  onSearch() {
    this.getStockSummary(true, this.currentUserId);
  }
  formatDate(date: NgbDateStruct): string {
    if (!date) return '';
    const m = date.month < 10 ? '0' + date.month : date.month;
    const d = date.day < 10 ? '0' + date.day : date.day;
    return `${date.year}-${m}-${d}`;
  }

  // getStockSummary(reset: boolean = false) {
  //   if (reset) {
  //     this.page = 1;
  //     this.stockData = [];
  //     this.hasMore = true;
  //     this.loading = true;
  //   }

  //   const params = {
  //     startDate: this.formatDate(this.startDate),
  //     endDate: this.formatDate(this.endDate),
  //     search: this.searchTerm,
  //     filterType: this.filterType,
  //     page: this.page,
  //     limit: this.limit,
  //     user: this.currentUserId // Backend 'user' key mang raha hai
  //   };

  //   this.genericService.getAllWithQuery(apiType.stockSummary, params).subscribe({
  //     next: (res: any) => {
  //       this.loading = false;
  //       this.loadingMore = false;
  //       const newData = res.data || [];
  //       this.stockData = [...this.stockData, ...newData];
  //       this.summary = res.summary;
  //       this.hasMore = res.hasMore;
  //     },
  //     error: (err) => {
  //       this.loading = false;
  //       this.loadingMore = false;
  //     }
  //   });
  // }
getStockSummary(reset: boolean = false, selectedId?: string) {
    if (reset) {
      this.page = 1;
      this.stockData = [];
      this.hasMore = true;
      this.loading = true;
    }

    // Agar selectedId pass hui hai toh wo use karein, warna currentUserId
    const finalUserId = selectedId || this.currentUserId;

    const params = {
      startDate: this.formatDate(this.startDate),
      endDate: this.formatDate(this.endDate),
      search: this.searchTerm,
      filterType: this.filterType,
      page: this.page,
      limit: this.limit,
      user: finalUserId // Ab yahan direct passed ID jayegi
    };

    console.log("API calling with User ID:", finalUserId);

    this.genericService.getAllWithDynamicUser(apiType.stockSummary, params).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.loadingMore = false;
        const newData = res.data || [];
        this.stockData = [...this.stockData, ...newData];
        this.summary = res.summary;
        this.hasMore = res.hasMore;
      },
      error: (err) => {
        this.loading = false;
        this.loadingMore = false;
      }
    });
  }
  onTableScroll(event: any) {
    const threshold = 10;
    const position = event.target.scrollTop + event.target.offsetHeight;
    const height = event.target.scrollHeight;
    if (position >= height - threshold && !this.loadingMore && this.hasMore && !this.loading) {
      this.loadMore();
    }
  }

  loadMore() {
    this.loadingMore = true;
    this.page++;
    this.getStockSummary(false);
  }

  // onSearch() {
  //   console.log("Search Triggered with User ID:", this.currentUserId); 
  //   this.getStockSummary(true);
  // }


  getUserId() {
     this.authService.getUserId().subscribe({
       next: (userId: string) => {
        this.currentUserId = userId;
        console.log('User ID:', userId);
       }
     });
  }
  // getAllUsers(){
  //   this.UserService.getAllUsers().subscribe({
  //     next: (res: any) => {
  //       this.allusers = res;
  //       console.log("Users Data:", res);
  //     },
  //     error: (err) => {
  //       console.error("API Error", err);
  //     }
  //   });
  // }



// downloadExcel function ko is se replace karein

async downloadExcel() {
  this.loading = true;

  try {
    const params = {
      startDate: this.formatDate(this.startDate),
      endDate:   this.formatDate(this.endDate),
      search:    this.searchTerm,
      filterType: this.filterType,
      user:      this.currentUserId
    };

    // ✅ Sirf ek call - saara data ek saath
    const res: any = await this.genericService
      .getAllWithDynamicUser(apiType.stockSummary+'/excel', params)
      .toPromise();

    if (res?.data?.length > 0) {
      this.generateCSV(res.data);
    } else {
      alert("Koi data nahi mila!");
    }

  } catch (error) {
    console.error("Download Error:", error);
    alert("Download fail ho gayi!");
  } finally {
    this.loading = false;
  }
}


generateCSV(data: any[]) {
  const headers = ["Product ID", "Product Name", "Barcode", 
                   "Opening", "Added", "Sold","Unit Price", "Amount", "Closing"];
  
  const rows = data.map(item => [
    item.productId,
    `"${(item.productName || '').replace(/"/g, '""')}"`, // ✅ Quotes escape
    item.barcode,
    item.opening,
    item.added,
    item.sold,
    item.unitPrice || 0, 
    item.amount,
    item.closing
  ]);

  const csvContent = "\uFEFF" + // ✅ BOM - Excel encoding fix
    headers.join(",") + "\n" + 
    rows.map(e => e.join(",")).join("\n");

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Stock_Report_${this.formatDate(this.startDate)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}


}