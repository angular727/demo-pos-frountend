import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-product-barcode',
  templateUrl: './product-barcode.component.html',
  styleUrls: ['./product-barcode.component.scss']
})
export class ProductBarcodeComponent implements OnInit {
  @Input() message!: any;
  barcodeUrl: SafeUrl | null = null;
  loading = false;
  error: string | null = null;
  product: any = null;
  productId:any
  constructor(
    private genericService: GenericService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    if(this.message){
      this.productId=this.message.productId
      console.log("productId ", this.productId)
    }
    if (this.productId) {
      this.loadBarcode();
      this.loadProductDetails();
    }
  }

  loadBarcode(): void {
    this.loading = true;
    this.error = null;
    
    this.genericService.getBarcode(apiType.product, this.productId).subscribe({
      next: (blob: Blob) => {
        // Create a URL for the blob
        const objectUrl = URL.createObjectURL(blob);
        // Sanitize URL for Angular to trust it
        this.barcodeUrl = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
        console.log('Barcode URL:', this.barcodeUrl);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading barcode:', err);
        this.error = 'Failed to load barcode';
        this.loading = false;
      }
    });
  }

  loadProductDetails(): void {
    this.genericService.getSingle(apiType.product, this.message._id).subscribe({
      next: (data) => {
        this.product = data;
      },
      error: (err) => {
        console.error('Error loading product details:', err);
      }
    });
  }
  // Add to product-barcode.component.ts
  printBarcode(): void {
    if (!this.barcodeUrl) return;
    
    // Get the raw blob URL directly from the SafeUrl object
    const rawUrl = (this.barcodeUrl as any).changingThisBreaksApplicationSecurity;
    
    fetch(rawUrl)
      .then(response => response.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          
          const printWindow = window.open('', '_blank');
          if (printWindow) {
            printWindow.document.write(`
              <html>
                <head>
                  <title>Print Barcode</title>
                  <style>
                    body { 
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      height: 100vh;
                      margin: 0;
                    }
                    .barcode-wrapper {
                      text-align: center;
                    }
                    @media print {
                      @page { margin: 0; }
                      body { margin: 1cm; }
                    }
                  </style>
                </head>
                <body>
                  <div class="barcode-wrapper">
                    <img src="${dataUrl}" />
                    <p>${this.message?.barcode || this.message?.productId || ''}</p>
                  </div>
                  <script>
                    window.onload = function() {
                      setTimeout(function() {
                        window.print();
                        window.close();
                      }, 1000); // Increased timeout for more reliability
                    };
                  </script>
                </body>
              </html>
            `);
            printWindow.document.close();
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(error => {
        console.error('Error converting barcode to data URL:', error);
      });
  }
}
