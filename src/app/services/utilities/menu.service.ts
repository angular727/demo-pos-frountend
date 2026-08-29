// menu.service.ts
import { Injectable } from '@angular/core';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { Subject, filter } from 'rxjs';
import { ROUTES } from 'src/app/shared/constant/routes';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  // private menuDataSubject = new Subject<{ name: string, count: any ,menuData?:any}>();
  private menuDetailSubject = new Subject<{ name:any, count:any, totalCount:any}>();
  currentRouteText: string;
  routes= ROUTES
  // menuData$ = this.menuDataSubject.asObservable();
  menuDetail$ = this.menuDetailSubject.asObservable();

  constructor(private router: Router){
    this.subscribeToRouterEvents();
  
    this.captureInitialUrl();
    // this.router.events.subscribe(event => {
    //   if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError) {
    //     // const currentUrl = event.urlAfterRedirects; // Get the updated URL
    //     const currentUrl =  this.router.url;
    //    console.log("currentUrl ", currentUrl)
    //         if(this.routes[currentUrl]){
    //           this.currentRouteText = this.routes[currentUrl]
    //         }else{
    //           const updatedUrl = currentUrl.replace(/\/\w+$/, '');
    //           if(updatedUrl) this.currentRouteText = this.routes[updatedUrl]
    //         }
                 
    //         this.emitMenuDetail(  {name:this.currentRouteText})  
    
    //   }
    // });
  }
  private subscribeToRouterEvents(): void {
  
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError)
    ).subscribe((event) => {
      const currentUrl =  this.router.url;
     
      if(this.routes[currentUrl]){
        this.currentRouteText = this.routes[currentUrl]
      }else{
        const updatedUrl = currentUrl.replace(/\/\w+$/, '');
        if(updatedUrl) this.currentRouteText = this.routes[updatedUrl]
      }
           
      this.emitMenuDetail(  {name:this.currentRouteText})  
    });
  }
  private captureInitialUrl(): void {
    const currentUrl = this.router.url;
   
    if(this.routes[currentUrl]){
      this.currentRouteText = this.routes[currentUrl]
    }else{
      const updatedUrl = currentUrl.replace(/\/\w+$/, '');
      if(updatedUrl) this.currentRouteText = this.routes[updatedUrl]
    }
         
    this.emitMenuDetail(  {name:this.currentRouteText})
  }
  emitMenuDetail(menuData:any ) {
    if(!menuData?.name) menuData.name =  this.currentRouteText;
    if(!menuData?.count) menuData.count = 0;
  
    this.menuDetailSubject.next(menuData);
  }
 
}
