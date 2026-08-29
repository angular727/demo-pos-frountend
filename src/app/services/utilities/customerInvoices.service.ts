import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';

// Workaround for TypeScript definition issues
declare const require: any;
const pdfMake = require('pdfmake/build/pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

export interface InvoiceItem {
  productName: string;
  crossSign?: {
    value1: number;
    value2: number;
    value3: number;
    value4: number;
  };
  description?: string;
  qty: number;
  price: number;
  totalPrice: number;
}

export interface Invoice {
  invoiceNumber: string;
  date: string;
  reason: string;
  items: InvoiceItem[];
  deliveryCharges: number;
  grandTotal: number;
  totalAfterDiscount?: number;
  receivedAmount?: number;
  remainingAmount?: number;
  debit?: number;
  credit?: number;
  runningBalance: number;
  entityName: string;
  description?: string;
}

export interface CustomerReport {
  accountName: string;
  dateRange: {
    from: string;
    to: string;
  };
  invoices: Invoice[];
  ledgerSummary?: {
    openingBalance?: number;
    totalInvoiced?: number;
    totalPaid?: number;
    currentBalance?: number;
  };
  openingBalance?: number; // Add this property
}

@Injectable({
  providedIn: 'root'
})
export class CustomerInvoicePdfService {
  constructor(private datePipe: DatePipe) { }
  openingBalance: number = 0;
  
  generateCustomerInvoiceReport(reportData: CustomerReport, filename: string): void {
    const docDefinition = this.createDocumentDefinition(reportData);
    pdfMake.createPdf(docDefinition).download(`${filename}.pdf`);
  }

  openCustomerInvoiceReport(reportData: CustomerReport): void {
    const docDefinition = this.createDocumentDefinition(reportData);
    pdfMake.createPdf(docDefinition).open();
  }

  private createDocumentDefinition(reportData: CustomerReport): any {
    // Use openingBalance from reportData directly
    const openingBalance = reportData.openingBalance || reportData.ledgerSummary?.openingBalance || 0;
    console.log('PDF c', openingBalance);
    
    const content = [];
    
    // Get current date for top right
    const currentDate = new Date();
    const formattedCurrentDate = this.formatDisplayDate(currentDate);
    const formattedTime = currentDate.toLocaleTimeString('en-US', { 
      hour12: true, 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    // Add current date/time on left and page number on right
    content.push({
      columns: [
        { 
          text: `${this.formatFullDate(currentDate)} ${formattedTime}`,
          fontSize: 8,
          width: '*'
        },
        { 
          text: 'Page 1 of 3',
          alignment: 'right',
          fontSize: 8,
          width: 'auto'
        }
      ],
      margin: [0, 0, 0, 15]
    });

    // Main header
    content.push({
      text: 'AL-FALAH DENTAL LAB',
      style: 'mainHeader',
      alignment: 'center',
      margin: [0, 0, 0, 5]
    });

    content.push({
      text: 'CUSTOMER DETAIL LEDGER',
      style: 'subMainHeader',
      alignment: 'center',
      margin: [0, 0, 0, 20]
    });
const fromDate = this.datePipe.transform(reportData.dateRange.from, 'd-MMMM-yyyy');
const toDate = this.datePipe.transform(reportData.dateRange.to, 'd-MMMM-yyyy');

    content.push({
      columns: [
        { text: '', width: '*' },
        { 
          text: `From: ${fromDate}  To: ${toDate}`,
          alignment: 'right',
          fontSize: 10,
          margin: [0, 0, 0, 10]
        }
      ]
    });
   
    // Account name and opening balance row - Use the correct opening balance
    content.push({
      columns: [
        { 
          text: `ACCOUNT NAME: ${reportData.accountName.toUpperCase()}`,
          fontSize: 10,
          bold: true
        },
        { 
          text: `OPENING BAL: ${openingBalance.toLocaleString()}`,
          alignment: 'right',
          fontSize: 10,
          bold: true
        }
      ],
      margin: [0, 0, 0, 10]
    });

    // Create the main ledger table - Pass the correct opening balance
    content.push(this.createLedgerTable(reportData, openingBalance));

    return {
      content: content,
      styles: {
        mainHeader: {
          fontSize: 16,
          bold: true
        },
        subMainHeader: {
          fontSize: 14,
          bold: true
        },
        tableHeader: {
          bold: true,
          fontSize: 9,
          color: 'black',
          fillColor: '#f5f5f5'
        },
        tableCell: {
          fontSize: 8
        },
        crossSignText: {
          fontSize: 7
        }
      },
      defaultStyle: {
        fontSize: 9
      },
      pageSize: 'A4',
      pageMargins: [25, 25, 25, 25]
    };
  }

  private createLedgerTable(reportData: CustomerReport, openingBalance: number): any {
    const tableBody = [];
    const invoiceEndRows: number[] = []; // Track which rows are invoice ends
    
    // Table headers
    tableBody.push([
      { text: 'DATE', style: 'tableHeader', alignment: 'center' },
      { text: 'V.NO', style: 'tableHeader', alignment: 'center' },
      { text: 'DESCRIPTION', style: 'tableHeader', alignment: 'center' },
      { text: 'QTY', style: 'tableHeader', alignment: 'center' },
      { text: 'PRICE', style: 'tableHeader', alignment: 'center' },
      { text: 'DEBIT', style: 'tableHeader', alignment: 'center' },
      { text: 'CREDIT', style: 'tableHeader', alignment: 'center' },
      { text: 'BALANCE', style: 'tableHeader', alignment: 'center' }
    ]);

    // Use the passed opening balance instead of reportData.ledgerSummary?.openingBalance
    let runningBalance = openingBalance;

    reportData.invoices.forEach((invoice, invoiceIndex) => {
      if (invoice.items && invoice.items.length > 0) {
        // First row with date and invoice number - use the already formatted date
        tableBody.push([
          { text: invoice.date, style: 'tableCell' }, // This is already formatted as 'd-MMMM-yyyy'
          { text: invoice.invoiceNumber, style: 'tableCell', alignment: 'center' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' }
        ]);

        // Items rows
        invoice.items.forEach((item, itemIndex) => {
          // Update running balance for this item
          runningBalance += item.totalPrice;

          // Item row with description and cross sign
          const descriptionCell = item.crossSign ? 
            this.createDescriptionWithCrossSign(item.productName, item.crossSign, item.description) : 
            { 
              stack: [
                { text: item.description ? `${item.productName} - ${item.description}` : item.productName, style: 'tableCell', margin: [0, 0, 0, 5] }
              ]
            };

          tableBody.push([
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            descriptionCell,
            { text: item.qty.toString(), style: 'tableCell', alignment: 'center' },
            { text: item.price.toLocaleString(), style: 'tableCell', alignment: 'right' },
            { text: item.totalPrice.toLocaleString(), style: 'tableCell', alignment: 'right' },
            { text: '0.00', style: 'tableCell', alignment: 'right' },
            { text: `${runningBalance.toLocaleString()} DR`, style: 'tableCell', alignment: 'right' }
          ]);
        });

        // Add delivery charges if any
        if (invoice.deliveryCharges > 0) {
          runningBalance += invoice.deliveryCharges;
          tableBody.push([
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: invoice.deliveryCharges.toLocaleString(), style: 'tableCell', alignment: 'right' },
            { text: '0.00', style: 'tableCell', alignment: 'right' },
            { text: `${runningBalance.toLocaleString()} DR`, style: 'tableCell', alignment: 'right' }
          ]);
        }

        // Add credit/payment if any
        if (invoice.credit && invoice.credit > 0) {
          tableBody.push([
            { text: invoice.date, style: 'tableCell' }, // Use already formatted date
            { text: invoice.invoiceNumber.replace('SI-', 'CR-'), style: 'tableCell', alignment: 'center' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' }
          ]);

          runningBalance -= invoice.credit;
          tableBody.push([
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '', style: 'tableCell' },
            { text: '0.00', style: 'tableCell', alignment: 'right' },
            { text: invoice.credit.toLocaleString(), style: 'tableCell', alignment: 'right' },
            { text: `${runningBalance.toLocaleString()} DR`, style: 'tableCell', alignment: 'right' }
          ]);
        }

        // Mark this as invoice end (after last row of this invoice)
        invoiceEndRows.push(tableBody.length);

      } else {
        // For simple transactions without items
        tableBody.push([
          { text: invoice.date, style: 'tableCell' }, // Use already formatted date
          { text: invoice.invoiceNumber, style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' }
        ]);

        runningBalance += (invoice.debit || 0) - (invoice.credit || 0);
        
        tableBody.push([
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: invoice.description || this.getReasonDescription(invoice.reason), style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: '', style: 'tableCell' },
          { text: (invoice.debit || 0).toLocaleString(), style: 'tableCell', alignment: 'right' },
          { text: (invoice.credit || 0).toLocaleString(), style: 'tableCell', alignment: 'right' },
          { text: `${runningBalance.toLocaleString()} DR`, style: 'tableCell', alignment: 'right' }
        ]);

        // Mark this as invoice end (after transaction row)
        invoiceEndRows.push(tableBody.length);
      }
    });

    return {
      table: {
        headerRows: 1,
        widths: ['auto', 'auto', '*', '9%', '9%', '9%', '9%', '9%'],
        body: tableBody
      },
      layout: {
        hLineWidth: function(i, node) {
          if (i === 0) return 1; // Top border
          if (i === 1) return 1; // Below header
          if (i === node.table.body.length) return 1; // Bottom border (end of ledger)
          
          // Check if this is an invoice end row
          if (invoiceEndRows.includes(i)) {
            return 1; // Line after each invoice ends
          }
          
          // Check if this is the start of a new invoice (date and V.NO are filled)
          const currentRow = node.table.body[i];
          const previousRow = node.table.body[i - 1];
          if (previousRow && previousRow[0] && previousRow[0].text && previousRow[1] && previousRow[1].text) {
            return 0; // Remove line under the DATE row
          }
          
          // Check if this is the start of a new invoice
          if (currentRow && currentRow[0] && currentRow[0].text && currentRow[1] && currentRow[1].text) {
            return 1; // Thick line before new invoice
          }
          
          // Check if the previous row was a new invoice start or header
          if (previousRow && ((previousRow[0] && previousRow[0].text && previousRow[1] && previousRow[1].text) || i === 1)) {
            return 1; // Keep border after invoice start or header
          }
          
          return 0; // Remove other light horizontal lines within the same invoice
        },
        vLineWidth: function(i, node) {
          return 0; // Remove vertical lines completely
        },
        hLineColor: function(i, node) {
          if (i === 0 || i === 1) return 'black';
          if (i === node.table.body.length) return 'black'; // Bottom border color
          
          // Check if this is an invoice end row
          if (invoiceEndRows.includes(i)) {
            return 'black'; // Color for invoice end lines
          }
          
          // Check if this is the start of a new invoice
          const currentRow = node.table.body[i];
          if (currentRow && currentRow[0] && currentRow[0].text && currentRow[1] && currentRow[1].text) {
            return 'black';
          }
          
          // Check if the previous row was a new invoice start or header
          const previousRow = node.table.body[i - 1];
          if (previousRow && ((previousRow[0] && previousRow[0].text && previousRow[1] && previousRow[1].text) || i === 1)) {
            return 'black';
          }
          
          return '#666'; // Default color for minimized lines
        },
        vLineColor: function(i, node) {
          return '#666'; // Default color (not visible due to width = 0)
        },
        paddingLeft: function(i) { return 4; },
        paddingRight: function(i) { return 4; },
        paddingTop: function(i) { return 2; },
        paddingBottom: function(i) { return 2; }
      }
    };
  }

  private createDescriptionWithCrossSign(productName: string, crossSign: any, description?: string): any {
    return {
      stack: [
        { 
          text: description ? `${productName} - ${description}` : productName, 
          style: 'tableCell', 
          margin: [0, 0, 0, 5] 
        },
        {
          columns: [
            {
              stack: [
                {
                  canvas: [
                    { type: 'line', x1: 0, y1: 10, x2: 40, y2: 10, lineWidth: 0.5 },
                    { type: 'line', x1: 20, y1: 0, x2: 20, y2: 20, lineWidth: 0.5 }
                  ],
                  width: 40,
                  height: 20
                },
                {
                  columns: [
                    { text: crossSign.value1?.toString() || '', width: 20, alignment: 'center', fontSize: 6, margin: [0, -18, 0, 0] },
                    { text: crossSign.value2?.toString() || '', width: 20, alignment: 'center', fontSize: 6, margin: [0, -18, 0, 0] }
                  ],
                  margin: [0, 0, 0, 0]
                },
                {
                  columns: [
                    { text: crossSign.value3?.toString() || '', width: 20, alignment: 'center', fontSize: 6, margin: [0, -10, 0, 0] },
                    { text: crossSign.value4?.toString() || '', width: 20, alignment: 'center', fontSize: 6, margin: [0, -10, 0, 0] }
                  ],
                  margin: [0, 0, 0, 0]
                }
              ],
              width: 40
            },
            { text: '', width: '*' }
          ]
        }
      ]
    };
  }

  private getReasonDescription(reason: string): string {
    const reasons: any = {
      'invoice': 'Invoice',
      'payment': 'Payment',
      'customerTransaction': 'Customer Transaction',
      'supplierTransaction': 'Supplier Transaction',
      'editInvoice': 'Edit Invoice',
      'openingBalance': 'Opening Balance',
      'saleReturn': 'Sale Return',
    };
    return reasons[reason] || reason;
  }

  private formatDisplayDate(date: Date | null): string {
    if (!date) return '';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}-${month}-${year}`;
  }

  private formatFullDate(date: Date): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${dayName}, ${monthName} ${day}, ${year}`;
  }

  // Helper function to generate random 4 digit number
  private generateRandomNumber(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  generateSampleData(backendData: any[]): CustomerReport {
    console.log("backendData", backendData);
    const accountName = backendData[0]?.entityName || 'Unknown Customer';
    let startDate = backendData[0]?.invoiceDetails?.saleDate?.split('T')[0] || backendData[0].createdAt;
    let endDate = backendData[backendData.length - 1]?.invoiceDetails?.saleDate?.split('T')[0] || backendData[backendData.length - 1].createdAt;
    console.log("endDate", endDate);
    console.log("startDate", startDate);

    const invoices: Invoice[] = backendData.map(transaction => {
      let invoicenumber = transaction.reasonReadableNo;
      
      // Check if it's only numbers
      if (/^\d+$/.test(invoicenumber)) {
        invoicenumber = `SI-${invoicenumber}`;
      } else {
        // If it's a string (like "Transaction"), check debit/credit values
        const randomNum = this.generateRandomNumber();
        
        // Check transaction object for credit and debit values
        if (transaction.credit && transaction.credit > 0) {
          invoicenumber = `CR-${randomNum}`;
        } else if (transaction.debit && transaction.debit > 0) {
          invoicenumber = `CP-${randomNum}`;
        } else {
          invoicenumber = `CP-${randomNum}`; // Default to CP if both are 0
        }
      }

      if (transaction.invoiceDetails) {
        const rawDate = transaction.invoiceDetails?.transactionDate || transaction.transactionDate;
        const formattedDate = this.datePipe.transform(rawDate, 'd-MMMM-yyyy');
              transaction.invoiceDetails.saleDetail =  transaction.invoiceDetails.saleDetail.reduce((acc, curr) => {
              const existingItem = acc.find((item) => item.productId === curr.productId);
              if (existingItem) {
                existingItem.saleQuantity += curr.saleQuantity;
                existingItem.saleDiscount += curr.saleDiscount || 0;
                existingItem.productProfit += curr.productProfit || 0;
                existingItem.totalPrice += curr.totalPrice;
              } else {
                acc.push({ ...curr });
              }
              return acc;
            }, []);
        return {
          invoiceNumber: invoicenumber,
          date: formattedDate || '', // This is already formatted as 'd-MMMM-yyyy'
          description: transaction.description || '',
          reason: transaction.description,
          entityName: transaction.entityName,
          items: transaction.invoiceDetails.saleDetail.map((detail: any) => ({
            productName: detail.productName,
            crossSign: detail.crossSign ? {
              value1: detail.topLeft || '',
              value2: detail.topRight || '',
              value3: detail.bottomLeft || '',
              value4: detail.bottomRight || ''
            } : undefined,
            description: detail.description || '',
            qty: detail.saleQuantity || 0,
            price: detail.salePrice || 0,
            totalPrice: detail.totalPrice || 0,
          })),

          deliveryCharges: transaction.invoiceDetails.deliveryCharges || 0,
          grandTotal: transaction.invoiceDetails.totalAfterDiscount || transaction.debit || 0,
          receivedAmount: transaction.invoiceDetails.receivedAmount || 0,
          remainingAmount: transaction.debit || 0,
          totalAfterDiscount: transaction.invoiceDetails.totalAfterDiscount || 0,
          debit: transaction.debit || 0,
          credit: transaction.credit || 0,
          runningBalance: 0,
        };
      } else {
        // For transactions without invoiceDetails, format the date here as well
        const rawDate =  transaction.transactionDate || transaction.createdAt;
        const formattedDate = this.datePipe.transform(rawDate, 'd-MMMM-yyyy');
        
        return {
          invoiceNumber: invoicenumber,
          entityName: transaction.entityName,
          date: formattedDate || '', // This is already formatted as 'd-MMMM-yyyy'
          reason: transaction.description,
          items: [],
          deliveryCharges: 0,
          grandTotal: transaction.debit || transaction.credit || 0,
          debit: transaction.debit || 0,
          credit: transaction.credit || 0,
          receivedAmount: transaction.credit || 0,
          remainingAmount: transaction.debit - transaction.credit || 0,
          runningBalance: 0,
        };
      }
    });

    const ledgerSummary = {
      openingBalance: 0, // This will be overridden by the actual openingBalance
      totalInvoiced: backendData
        .filter(t => t.invoiceDetails)
        .reduce((sum, t) => sum + (t.invoiceDetails?.totalAfterDiscount || t.debit || 0), 0),
      totalPaid: backendData
        .filter(t => !t.invoiceDetails && t.credit > 0)
        .reduce((sum, t) => sum + (t.credit || 0), 0),
    };

    return {
      accountName,
      dateRange: {
        from: backendData.length > 0 ? this.formatDisplayDate(new Date(startDate)) : '',
        to: backendData.length > 0 ? this.formatDisplayDate(new Date(endDate)) : ''
      },
      invoices,
      ledgerSummary
    };
  }
}