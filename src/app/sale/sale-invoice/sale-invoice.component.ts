import { Component, OnInit } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import { DateFormat } from 'src/app/services/utilities/dateParse/date-format';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { Invoice } from 'src/app/shared/constant/saleInvoice';
const pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

// Initialize the VFS with the default fonts (this includes Roboto)


// Type assertion to bypass the issue
// pdfMake.vfs = pdfFonts as any;

// pdfMake.fonts = {
//   Roboto: {
//     normal: 'Roboto-Regular.ttf',
//     bold: 'Roboto-Medium.ttf',
//     italics: 'Roboto-Italic.ttf',
//     bolditalics: 'Roboto-MediumItalic.ttf'
//   }
// };

// (pdfMake as any).fonts = fonts;


@Component({
  selector: 'app-sale-invoice',
  templateUrl: './sale-invoice.component.html',
  styleUrls: ['./sale-invoice.component.scss']
})
export class SaleInvoiceComponent implements OnInit {


// Mock data for the invoice
invoice:Invoice;

logoConvertedToBase64: string = '';

constructor(private genericService: GenericService) { }

ngOnInit(): void {
  this.genericService.getSingle(apiType.sale, '67bb1faa176926daa3cea167')
  .subscribe(invoice => {
    console.log('Invoice:', invoice);
    this.invoice = { ...invoice};
   
  });
  // Convert logo to base64 when component initializes
  this.fileToBase64('../../assets/logos/logo.png')
    .then((data) => {
      this.logoConvertedToBase64 = data as string;
    })
    .catch(error => {
      console.error('Error converting logo to base64:', error);
      // Fallback to placeholder logo if conversion fails
        this.logoConvertedToBase64 = 'data:image/png;base64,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';
    });
}

/**
 * Converts a file path to a base64 string
 * @param url - The path to the image file
 * @returns A promise that resolves to the base64 string
 */
fileToBase64(url: string): Promise<string | ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = function() {
      const reader = new FileReader();
      reader.onloadend = function() {
        resolve(reader.result);
      };
      reader.readAsDataURL(xhr.response);
    };
    xhr.onerror = function() {
      reject(new Error('Failed to convert image to base64'));
    };
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.send();
  });
}

generatePDF(): void {
  // Logo image as base64 (you would replace this with your actual logo)
  // This is just a placeholder, you should use your actual logo
 

  // Define the document structure
  const docDefinition:any = {
   
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 60], // The bottom margin (60) affects footer position
      footer: function(currentPage, pageCount) { 
        return { 
          stack: [
            { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1 }] },
            { 
              text: 'Khanpur Road, Rahim Yar Khan Tel: +92 3338477881',
              alignment: 'center',
              margin: [0, 10, 0, 0]
            },
            { 
              text: currentPage.toString() + ' of ' + pageCount, 
              alignment: 'center',
              margin: [0, 5, 0, 0]
            }
          ],
          margin: [40, 0, 40, 0] // Left, top, right, bottom margins for the footer content
        };
      },
  
    content: [
      {
        columns: [
          {
            width: 70,
            image: this.logoConvertedToBase64
          },
          {
            width: '*',
            stack: [
              { text: 'Alfalah Dental Lab & Supply', style: 'header' },
              { text: 'Quality You Can Trust', style: 'subheader' }
            ],
            alignment: 'center'
          },
          {
            width: 70,
            text: ''
          }
        ]
      },
      { canvas: [{ type: 'line', x1: 0, y1: 5, x2: 515, y2: 5, lineWidth: 1 }] },
      {
        columns: [
          {
            width: '50%',
            stack: [
              { text: 'invoice # ' + this.invoice.orderNo, style: 'invoiceDetails' },
              { text: 'Customer Name: ' + this.invoice.customerRef.name, style: 'invoiceDetails' },
              { text: 'Phone: ' + this.invoice.customerRef.phone, style: 'invoiceDetails' }
            ]
          },
          {
            width: '50%',
            stack: [
              { text: 'Date: ' + this.dateFormatter(this.invoice.saleDate), style: 'invoiceDetails', alignment: 'right' },
              { text: 'Adress: ' + this.invoice?.customerRef.address, style: 'invoiceDetails', alignment: 'right' }
            ]
          }
        ],
        margin: [0, 20, 0, 20]
      },
      {
        table: {
          headerRows: 1,
          widths: ['*', '*', 'auto', 'auto', 'auto', 'auto'],
          body: [
            [
              { text: 'Name', style: 'tableHeader' },
              { text: 'description', style: 'tableHeader' },
              { text: 'quantity', style: 'tableHeader' },
              { text: 'salePrice', style: 'tableHeader' },
              { text: 'discount', style: 'tableHeader' },
              { text: 'Total Price', style: 'tableHeader' }
            ],
            ...this.invoice.saleDetail.map(item => [
              item.productName || '',
              item.description || '',
              item.saleQuantity.toString() || '0',
              item.salePrice.toString() || '0',
              item?.discount?.toString() || '0',
              item.totalPrice.toString() || '0'
            ])
          ]
        }
      },
      {
        columns: [
          { width: '*', text: '' },
          {
            width: 'auto',
            table: {
              widths: ['*', 'auto'],
              body: [
                ['SubTotal', 'Rs.' + this.invoice.subTotal],
                ['Delivery Charges', 'Rs.' + this.invoice.deliveryCharges],
                ['Total', 'Rs.' + this.invoice?.totalAfterDiscount],
                ['Outstanding Balance', 'Rs.' + this.invoice.outstandingBalance],
                ['Grand Total', 'Rs.' + this.invoice.grandTotal],
                ['Received', 'Rs.' + this.invoice.receivedAmount],
                ['Remainig', 'Rs.' + this.invoice.remainingAmount]
              ]
            },
            layout: 'noBorders',
            margin: [0, 20, 0, 0]
          }
        ]
      },
     
    ],
    styles: {
      header: {
        fontSize: 18,
        bold: true,
        margin: [0, 0, 0, 5]
      },
      subheader: {
        fontSize: 14,
        margin: [0, 0, 0, 10]
      },
      invoiceDetails: {
        fontSize: 12,
        margin: [0, 5, 0, 0]
      },
      tableHeader: {
        bold: true,
        fontSize: 12,
        color: 'black'
      }
    }
  };

  // Create the PDF
  const pdf = pdfMake.createPdf(docDefinition);
  
  // Open PDF in a new window
  pdf.open();
}


dateFormatter(date){
  return date.toString().split('T')[0];
}
}

