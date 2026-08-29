import { Injectable } from '@angular/core';
import { Invoice } from 'src/app/shared/constant/saleInvoice';

declare const require: any;
const pdfMake = require('pdfmake/build/pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  logoConvertedToBase64: string = '';

  constructor() {
    this.imageToBase64('../../../assets/logos/logo2.png');
  }

  imageToBase64(url: string) {
    this.fileToBase64(url)
      .then((data) => {
        this.logoConvertedToBase64 = data as string;
      })
      .catch(error => {
        console.error('Error converting logo to base64:', error);
        this.logoConvertedToBase64 = 'data:image/png;base64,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';
      });
  }

  async generatePDF(invoiceData: any, includeImages: boolean = false): Promise<void> {
    if (!invoiceData) return;

    const formatAmount = (num: any): string => {
      const val = Number(num ?? 0);
      return 'Rs.' + parseFloat(val.toFixed(2)).toString();
    };

    const prepareTableBody = () => {
        // invoiceData.saleDetail.sort((a, b) => a.productName.localeCompare(b.productName));

      const body: any[] = [
        [
          { text: '#', bold: true, fontSize: 7.5, alignment: 'center', fillColor: '#f5f5f5' },
          { text: 'Name', bold: true, fontSize: 7.5, fillColor: '#f5f5f5' },
          // CHANGE: Price pehle aa gaya
          { text: 'Price', bold: true, fontSize: 7.5, alignment: 'right', fillColor: '#f5f5f5' },
          // CHANGE: Qty baad mein aa gaya
          { text: 'Qty', bold: true, fontSize: 7.5, alignment: 'center', fillColor: '#f5f5f5' },
          { text: 'Disc', bold: true, fontSize: 7.5, alignment: 'right', fillColor: '#f5f5f5' },
          { text: 'Total', bold: true, fontSize: 7.5, alignment: 'right', fillColor: '#f5f5f5' }
        ]
      ];

      invoiceData.saleDetail.forEach((item: any ,i: number) => {
        const name = item.productName || '';

        const qty = Number(item.saleQuantity ?? 0);
        const price = Number(item.salePrice ?? 0);
        const disc = Number(item?.saleDiscount ?? 0);
        const lineTotal = (qty * price) - disc;

        body.push([
          { text: (i + 1).toString(), alignment: 'center', fontSize: 7.5 },
          { text: name, fontSize: 7.5, margin: [0, 1, 0, 1] },
          // CHANGE: Price variable pehle
          { text: price.toString(), alignment: 'right', fontSize: 7.5 },
          // CHANGE: Qty variable baad mein
          { text: qty.toString(), alignment: 'center', fontSize: 7.5 },
          { text: disc.toString(), alignment: 'right', fontSize: 7.5 },
          { text: lineTotal.toString(), alignment: 'right', fontSize: 7.5 }
        ]);
      });

      return body;
    };

    const tableBody = prepareTableBody();

    const docDefinition: any = {
      pageSize: {
        width: 226.77,
        height: "auto"
      },
      pageOrientation: 'portrait',
      pageMargins: [8, 8, 8, 8],

      content: [
        {
          columns: [
            {
              width: 50,
              image: this.logoConvertedToBase64,
              fit: [40, 40],
              alignment: 'left',
              margin: [0, 0, 0, 0]
            },
            {
              width: '*',
              stack: [
                { text: 'Ilahi-Bakhsh Grocery Store', fontSize: 11, bold: true, alignment: 'center' },
                { text: 'WhatsApp: 03078113348 | 03032845756', fontSize: 8, bold: true, alignment: 'center', margin: [0, 2, 0, 5] }
              ],
              margin: [0, 2, 0, 0]
            }
          ],
          columnGap: 4,
          margin: [0, 0, 0, 4]
        },

        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 218.77, y2: 0, lineWidth: 0.2 }], margin: [0, 2, 0, 3] },

        {
          columns: [
            {
              width: 105,
              stack: [
                { text: 'Invoice # ' + invoiceData.orderNo, fontSize: 7.5 },
                   { text: 'Cust: ' + (invoiceData.customerRef?.name === 'Walking' ? '-----' : invoiceData.customerRef?.name), fontSize: 7.5 },
                
              ]
            },
            {
              width: '*',
              stack: [
                // { text: 'Date: ' + this.dateFormatter(invoiceData.saleDate), fontSize: 7.5, alignment: 'right' },
                { 
  text: 'Date: ' + this.dateFormatter(invoiceData.updatedAt || invoiceData.createdAt || new Date()), 
  fontSize: 7.5, 
  alignment: 'right' 
},
                { text: 'Ph: ' + (invoiceData.customerRef?.phone === '03000000000' ? '-----' : invoiceData.customerRef?.phone), fontSize: 7.5, alignment: 'right' }
                // { text: 'Addr:', fontSize: 7.5, alignment: 'right' },
                // { text: (invoiceData?.customerRef?.address || '').substring(0, 30), fontSize: 7, alignment: 'right', lineHeight: 1 }
              ]
            }
          ],
          columnGap: 4,
          margin: [0, 0, 0, 5]
        },

        {
          table: {
            headerRows: 1,
            // CHANGE: Widths bhi update kiye hain taake Price ko thori zyada jagah mile
            // Name, Price(16%), Qty(10%), Disc, Total
            // widths: ['46%', '16%', '10%', '10%', '18%'],
            widths: ['8%', '38%', '16%', '10%', '10%', '18%'],
            body: tableBody
          },
          layout: {
            hLineWidth: () => 0.15,
            vLineWidth: () => 0.15,
            paddingLeft: () => 1.5,
            paddingRight: () => 1.5,
            paddingTop: () => 1,
            paddingBottom: () => 1
          },
          margin: [0, 0, 0, 5]
        },

        // ===== TOTALS SECTION =====
        {
          stack: [
            {
              columns: [
                { width: 65, text: 'Sub Total', fontSize: 7.5, bold: true },
                { width: '*', text: formatAmount(invoiceData.subTotal), fontSize: 7.5, bold: true, alignment: 'right' }
              ],
              margin: [0, 0, 0, 1]
            },
            {
              columns: [
                { width: 65, text: 'Total Discount', fontSize: 7.5, bold: true },
                { width: '*', text: formatAmount(invoiceData.totalDiscount), fontSize: 7.5, bold: true, alignment: 'right' }
              ],
              margin: [0, 0, 0, 1]
            },
            {
              columns: [
                { width: 65, text: 'Total', fontSize: 7.5, bold: true },
                { width: '*', text: formatAmount(invoiceData.totalAfterDiscount), fontSize: 7.5, bold: true, alignment: 'right' }
              ],
              margin: [0, 0, 0, 1]
            },
            {
              columns: [
                { width: 65, text: 'Received', fontSize: 7.5, bold: true },
                { width: '*', text: formatAmount(invoiceData.receivedAmount), fontSize: 7.5, bold: true, alignment: 'right' }
              ],
              margin: [0, 0, 0, 1]
            },
          ]
        },

        {
          canvas: [
            {
              type: 'line',
              x1: 0, y1: 0,
              x2: 218.77, y2: 0,
              lineWidth: 0.5,
              dash: { length: 2, space: 2 },
              lineColor: '#999'
            }
          ],
          margin: [0, 8, 0, 4]
        },
        {
          stack: [
            { text: '— Thank You for Your Business —', fontSize: 9, bold: true, alignment: 'center', margin: [0, 4, 0, 2], color: '#333' },
            { text: 'We Appreciate Your Trust in Us', fontSize: 7.5, alignment: 'center', margin: [0, 0, 0, 6] },
            { text: 'Note:- Errors may occur. For any issue, please contact us.', fontSize: 7.5, alignment: 'center', margin: [0, 0, 0, 6] }
          ]
        }
      ],

      defaultStyle: {
        fontSize: 7.5,
        lineHeight: 1.15,
        columnGap: 4
      },

      styles: {
        tableHeader: {
          bold: true,
          fontSize: 7.5,
          fillColor: '#f5f5f5'
        }
      }
    };

    const pdf = pdfMake.createPdf(docDefinition);
    pdf.open();
  }

  fileToBase64(url: string): Promise<string | ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function () {
        const reader = new FileReader();
        reader.onloadend = function () {
          resolve(reader.result);
        };
        reader.readAsDataURL(xhr.response);
      };
      xhr.onerror = () => reject(new Error('Failed to convert image to base64'));
      xhr.open('GET', url);
      xhr.responseType = 'blob';
      xhr.send();
    });
  }

  // dateFormatter(date: any): string {
  //   return date.toString().split('T')[0];
  // }
  dateFormatter(date: any): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleString('en-GB', { 
    day: '2-digit', 
    month: '2-digit', 
    year: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit' 
  }).replace(',', '');
}
}