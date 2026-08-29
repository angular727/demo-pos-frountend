import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';


import { distinctUntilChanged } from 'rxjs/operators';
import { SettingService } from 'src/app/services/settings/setting.service';
@Directive({
  selector: '[appLoader]'
})
export class LoaderDirective {
  @Input() loader: string;
  @Input() opacity: number=1;
  tableHeaderColor:any = '#6725f5' // 'rgb(77 81 167)';
  localUsername:any;
  tableHeaderColor1:any = '#201142' //'rgb(143 137 184)';
  subscription:any;
  constructor(private el: ElementRef,
    private settingService:SettingService ) {

      this.subscription = this.settingService.data$
      .pipe(distinctUntilChanged((prev, curr) => prev?.styles === curr?.styles && prev?.complaintHeadings === curr?.complaintHeadings))
      .subscribe(({styles, complaintHeadings }) => {
    
          if(styles.tableHeaderColor){
            this.tableHeaderColor = styles.tableHeaderColor;
          
            this.changeTableScrollColor()

           }
         });
  
    }

  ngOnInit() {
      
             this.changeTableScrollColor()
}

changeTableScrollColor(){
      let gradientStyle = `linear-gradient(to bottom, ${this.tableHeaderColor}, ${this.tableHeaderColor1})`;
      //const background='linear-gradient(rgb(77 81 167),rgb(77 81 167 / 39%),rgb(143 137 184 / 10%))'
      let rgba;
      if(this.opacity<1){
        
        rgba = 'rgba('+ this.hexToRgb(this.tableHeaderColor).r +','+ this.hexToRgb(this.tableHeaderColor).g +','+ this.hexToRgb(this.tableHeaderColor).b +','+this.opacity+')'
        //let rgba1 = 'rgba('+ this.hexToRgb(this.tableHeaderColor1).g +','+ this.hexToRgb(this.tableHeaderColor1).r +','+ this.hexToRgb(this.tableHeaderColor1).b +','+this.opacity +')'
        gradientStyle = `linear-gradient(to bottom, ${this.tableHeaderColor1}, ${rgba})`;
      
      }
      if(this.loader=='loader1'){
                this.el.nativeElement.style.setProperty('--loader-color',  this.tableHeaderColor);
              }else{
                this.el.nativeElement.style.setProperty('--loader-color',  this.tableHeaderColor1);
              }
               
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
