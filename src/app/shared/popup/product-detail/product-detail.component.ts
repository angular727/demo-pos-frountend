import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit {
@Input() data:any
@Input() options:any;
product:any
  constructor( private ngbActiveModal: NgbActiveModal ) { }

  ngOnInit(): void {
    this.product = this.data
    console.log("data is inside product details ", this.data)
  }
  closeModal() {
    this.ngbActiveModal.dismiss('Cross click');
  }

  
onPrint() {
  const printContents = document.getElementById('barcodeToPrint')?.innerHTML;
  if (!printContents) return;

  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Barcode Label</title>
      <style>
        @page { 
          size: 60mm 35mm;
          margin: 0mm;
        }
        * { 
          margin: 0;
          padding: 0px;
          box-sizing: border-box;
        }
        html { 
          width: 60mm;
          height: 35mm;
          overflow: hidden;
        }
        body { 
          width: 60mm;
          height: 35mm;
          margin: 0;
          padding: 0;
          overflow: hidden;
          display: block;
        }
        .label {
          width: 60mm;
          height: 35mm;
          padding: 1mm 2mm;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }
        .title {
          font-size: 10pt;
          font-weight: bold;
          margin-bottom: 1mm;
          text-align: center;
        }
        .barcode-container {
          width: 55mm;
          padding: 0mm ;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        ngx-barcode {
          display: block !important;
          width: 100% !important;
        }
        ngx-barcode svg {
          width: 100% !important;
          height: auto !important;
          display: block;
        }
        ngx-barcode svg text {
          font-size: 14pt !important;
          font-weight: bold !important;
          font-family: Arial, sans-serif !important;
        }
      </style>
    </head>
    <body><div class="label"><div class="title">${this.product.name}</div><div class="barcode-container">${printContents}</div></div><script>window.onload = function() { setTimeout(() => { window.print(); }, 500); }; window.onafterprint = () => window.close();</script></body>
    </html>
  `);

  printWindow.document.close();
}



}
