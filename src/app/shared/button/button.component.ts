import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent implements OnInit {
@Input() buttonText:any;
@Input() disabledBtn:boolean = false;
@Input() btnClasses:string = 'btn btn-primary text-white btn-sm mt-2'
@Output() buttonClick = new EventEmitter();
  constructor() { }
  
  ngOnInit(): void {
  }
  onButtonClick(){
    this.buttonClick.emit();
  }
}
