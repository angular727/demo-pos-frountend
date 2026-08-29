import { Component } from '@angular/core';
import { AuthService } from './services/auth/auth.service';
import { Router } from '@angular/router';
import { Role } from './shared/constant/roles';
import { LoadingInterceptor } from './services/utilities/routing-intercept.service';
import { pipe, Subject, takeUntil } from 'rxjs';
import { GenericService } from './services/utilities/generic.service';
import { apiType } from './shared/constant/APIEndpoints';
import { LocalStorageService } from './services/localStorage.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Vendor';
  user:any;
  private destroyed$=new Subject<void>();
  constructor(private authService:AuthService ,private genericService:GenericService, private loadingInterceptor: LoadingInterceptor, private router:Router){
    this.authService.loadUserCredentials()
    this.loadingInterceptor.setup();
    this.routeAfterLogin()
  }

  storeProdductsInLocalStorage(){
  //  this.genericService.getAll(apiType.product)
  //  .subscribe({
  //     next:(res:any)=>{
  //     this.localStorage.storeData('products', res)
  //     }
  //  })
  }

  

  routeAfterLogin(){
    this.authService.getUserDetails()
        .pipe(takeUntil(this.destroyed$))
       .subscribe((user:any)=>{
         if(user && user?.role){
   this.user =user
  
           if(user.role=== Role.posAdmin || user.role===Role.user){
            // this.storeProdductsInLocalStorage()
          console.log("user role ", user.role );
           this.router.navigate['sale/new-sale']
          }else{
             
          console.log("you don't have an access ", user ); 
          console.log("user role ", user.role );
            //  alert("you don't have an access " );
             this.authService.logOut()
           }
         }
        
         
       })
     }
     ngOnDestroy() {
      this.destroyed$.next();
      this.destroyed$.complete();
    }
}
