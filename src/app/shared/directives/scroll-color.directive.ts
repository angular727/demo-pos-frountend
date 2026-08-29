import { Directive, ElementRef, HostBinding, HostListener, Input, Renderer2 } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';


import { distinctUntilChanged } from 'rxjs/operators';
import { SettingService } from 'src/app/services/settings/setting.service';
import { Role } from '../constant/roles';
@Directive({
  selector: '[appScrollColor]'
})
export class ScrollColorDirective {
  @Input() scrollColor: string = "blue";
  @Input() opacity: number=1;
  tableHeaderColor:any;// 'rgb(77 81 167)';
  localUsername:any;
  tableHeaderColor1:any = '#201142' //'rgb(143 137 184)';
  scrolStyle:any;
  subscription:any;
  constructor(private el: ElementRef,  private renderer: Renderer2,
    private settingService:SettingService, private authService: AuthService) {

      
      this.subscription = this.settingService.data$
      .pipe(distinctUntilChanged((prev, curr) => prev?.styles === curr?.styles && prev?.complaintHeadings === curr?.complaintHeadings))
      .subscribe(({styles, complaintHeadings }) => {
        if(styles.tableHeaderColor){
          this.tableHeaderColor = styles.tableHeaderColor;
        
         }
         this.updateScrollbarStyles()
         
          });
  
    }
    @HostListener('window:resize')
    onResize() {
      this.updateScrollbarStyles();
    }
  
    ngAfterViewInit() {
      this.updateScrollbarStyles();
    }
  ngOnInit() {
    // let userRole = this.authService.getUserRole()

    // if(!this.tableHeaderColor && userRole == Role.cci || userRole == Role.admincci || userRole == Role.cciHead){
    //   this.tableHeaderColor = '#e97451'
    //  }
    //  else if(!this.tableHeaderColor && userRole == Role.vendor || userRole == Role.vendorAdmin){
    //    this.tableHeaderColor = '#0d6efd'
   
   
    //  } else if(!this.tableHeaderColor  && userRole == Role.ncc){
    //   this.tableHeaderColor = '#229dbf'
    //   this.tableHeaderColor1 = '#229dbf'  
  
    // }
    this.updateScrollbarStyles()
  
}

private updateScrollbarStyles() {
    
  this.scrolStyle = `
  ::-webkit-scrollbar {
    width: ${8}px;
    height: ${10}px;
    
  }
  ::-webkit-scrollbar-thumb {
    background: ${this.tableHeaderColor};
    transition: background 0.3s ease-in-out; /* Add transition property */

    
  }
  ::-webkit-scrollbar-thumb:hover {
   
    background:${this.tableHeaderColor};
  }
`;

  const styleElement = this.renderer.createElement('style');
  this.renderer.appendChild(styleElement, this.renderer.createText(this.scrolStyle));
  this.renderer.appendChild(this.el.nativeElement, styleElement);
}

 
hexToRgb(hex) {
  var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
} 

ngOnDestroy(){
  this.subscription.unsubscribe();
}
}
