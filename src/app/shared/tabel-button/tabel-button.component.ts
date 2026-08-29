import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-tabel-button',
  templateUrl: './tabel-button.component.html',
  styleUrls: ['./tabel-button.component.scss']
})
export class TabelButtonComponent implements OnInit {
  @Input() buttonText:any;
  @Output() buttonClick = new EventEmitter();
    constructor() { }
    
    ngOnInit(): void {
    }
    onButtonClick(){
      this.buttonClick.emit();
    }
  }

