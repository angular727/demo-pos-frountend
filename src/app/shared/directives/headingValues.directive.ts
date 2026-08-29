import { DatePipe } from '@angular/common';
import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[appHeadingResolved]'
})
export class HeadingResolvedDirective {
  @Input() excelHeadingsValue: any[];
  @Input() val: any;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainerRef: ViewContainerRef
  ) {}

  ngOnChanges() {
    this.viewContainerRef.clear();

    if (this.excelHeadingsValue && this.val) {
      this.excelHeadingsValue.forEach(excelHeading => {
        const context = { $implicit: this.getHeadingValue(this.val, excelHeading) };
        this.viewContainerRef.createEmbeddedView(this.templateRef, context);
      });
    }
  }

  private getHeadingValue(val: any, heading: any): any {
    // Implement your logic to get heading value here
    const keys = heading.split('.');
    let value = val;
    let feedback = ''
    // console.log("value[keys[0]] is ",value[keys[0]])
    if(keys[0] == 'uploadDate'){
        // Convert Excel date serial number to JavaScript date
    const baseDate = new Date(1899, 11, 30);
    const milliseconds = value[keys[0]] * 24 * 60 * 60 * 1000;
    const date = new Date(baseDate.getTime() + milliseconds);

    // Use Angular's built-in DatePipe to format the date
  
      const datePipe = new DatePipe('en-US');
      return datePipe.transform(date, 'yyyy-MM-dd');
    }else 
    if(keys[0] =='vendorFeedback' || keys[0]== 'nccFeedback'){
        if(val[keys[0]].length>0){
          for(let i of val[keys[0]]){
            if(i[keys[1]])  feedback += i[keys[1]] +','
          }
        }
        value =feedback;

     return value;
    }
    // else if(heading=='beforePic' || heading=='afterPic' || heading=='shopPic' || heading=='optionalPic'){
    //   if(value[keys[0]]?.url)   return value[keys[0]]?.url
    
    // }
    else {
       return value[keys[0]];
    }
  }
}
