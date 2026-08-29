import { Component, Input, OnInit } from '@angular/core';
import JsBarcode from 'jsbarcode';
@Component({
  selector: 'app-barcode-print',
  templateUrl: './barcode-print.component.html',
  styleUrls: ['./barcode-print.component.scss']
})
export class BarcodePrintComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }
 @Input() value: string = '';

  ngAfterViewInit() {
    if (this.value)
      JsBarcode('#barcode', this.value, {
        format: 'CODE128',
        width: 2,
        height: 60,
        displayValue: true
      });
  }
}
