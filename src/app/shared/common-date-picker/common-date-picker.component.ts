import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { NgbDatepicker } from '@ng-bootstrap/ng-bootstrap';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';


@Component({
  selector: 'app-common-date-picker',
  templateUrl: './common-date-picker.component.html',
  styleUrls: ['./common-date-picker.component.scss']
})
export class CommonDatePickerComponent implements OnInit {
  
@Input() fieldName
@Input() label

@Output() dateChanges = new EventEmitter()
@Input() defaultDate:string;
dateValue:string
  constructor( private fb:FormBuilder) { }
dateForm :any
dateFormatter:any = new DateFormat()
  ngOnInit(): void {
  this.dateValue = this.dateFormatter.fromISOString(this.defaultDate)

  }

 ngOnChanges(changes: SimpleChanges) {
   const defaultDate = changes['defaultDate']?.currentValue;
  console.log("default date " , defaultDate)

         this.dateValue = this.dateFormatter.fromISOString(defaultDate)
     
 
    
 
   }
  onDateChange(){
    console.log("changes are ", this.dateValue)
    const dateValue = this.dateValue;
    if (dateValue) {

      const isoDate =  this.dateFormatter.convertNgbDateToISOString(dateValue);
      const dateObject ={
        [this.fieldName]: isoDate
      }
      this.dateChanges.emit(dateObject)
    }
    }
  

}
