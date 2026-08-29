import { Injectable } from '@angular/core';

// Workaround for TypeScript definition issues
declare const require: any;
const pdfMake = require('pdfmake/build/pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

@Injectable({
  providedIn: 'root'
})
export class PdfMakeService {
  constructor() { }

  /**
   * Generate PDF from tabular data
   * @param tableData - Array of data objects
   * @param columns - Column definitions
   * @param title - Report title
   * @param filename - Output filename
   */
  generatePdf(
    tableData: any[], 
    columns: Array<{header: string, field: string, type: string, searchable: boolean, getter: any, width: string, format?: any}> = [], 
    title: string, 
    filename: string
  ): void {
    // Create table body
    const body = [];
    const headerRow = columns.map(column => column.header);
    body.push(headerRow);

    // Add data rows
    tableData.forEach(row => {
      const dataRow = columns.map(column => row[column.field] || '');
      body.push(dataRow);
    });
    
    // Calculate column widths based on content and specified width
    const widths = this.calculateColumnWidths(columns, tableData);
    
    // Create document definition with landscape orientation for many columns
    const isLandscape = columns.length > 6;
    
    const docDefinition = {
      content: [
        { text: title, style: 'header' },
        { text: new Date().toLocaleString(), alignment: 'right', margin: [0, 0, 0, 20] },
        {
          table: {
            headerRows: 1,
            widths: widths,
            body: body
          }
        }
      ],
      styles: {
        header: {
          fontSize: 18,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        tableHeader: {
          bold: true,
          fontSize: 12,
          color: 'black'
        }
      },
      defaultStyle: {
        fontSize: 10
      },
      footer: (currentPage, pageCount) => {
        return { 
          text: `Page ${currentPage} of ${pageCount}`,
          alignment: 'center'
        };
      },
      pageSize: 'A4',
      pageOrientation: isLandscape ? 'landscape' : 'portrait',
      pageMargins: [40, 60, 40, 60]
    };

    // Generate and download PDF
    pdfMake.createPdf(docDefinition).download(`${filename}.pdf`);
  }
  
  /**
   * Calculate optimal column widths based on content and specified widths
   * @param columns - Column definitions
   * @param data - Table data
   * @returns Array of column width values
   */
  private calculateColumnWidths(
    columns: Array<{header: string, field: string, type: string, searchable: boolean, getter: any, width: string, format?: any}>,
    data: any[]
  ): (string|number)[] {
    // If too many columns, use auto-width
    if (columns.length > 10) {
      return Array(columns.length).fill('auto');
    }
    
    // Use percentage-based widths if specified in column definition
    const percentageWidths = columns.map(column => {
      if (column.width && column.width.includes('%')) {
        // Convert percentage string to relative star value
        const percentage = parseInt(column.width, 10);
        return `${percentage}%`;
      } else if (column.width && column.width.includes('px')) {
        // Convert pixel width to number
        return parseInt(column.width, 10);
      } else {
        // Default width calculation based on content type
        if (column.type === 'number') {
          return 'auto';
        } else if (column.header.length > 20) {
          return '*';
        } else {
          return 'auto';
        }
      }
    });
    
    return percentageWidths;
  }
  
  /**
   * Generate PDF with charts/images
   * @param tableData - Array of data objects
   * @param columns - Column definitions
   * @param title - Report title
   * @param chartImageData - Base64 encoded chart image (optional)
   * @param filename - Output filename
   */
  generateReportWithChart(
    tableData: any[], 
    columns: {title: string, dataKey: string, width?: string}[], 
    title: string,
    chartImageData: string,
    filename: string
  ): void {
    // Create table body
    const body = [];
    const headerRow = columns.map(column => column.title);
    body.push(headerRow);

    // Add data rows
    tableData.forEach(row => {
      const dataRow = columns.map(column => row[column.dataKey] || '');
      body.push(dataRow);
    });
    
    // Calculate column widths
    const widths = columns.map(column => 
      column.width ? (column.width.includes('%') ? `${parseInt(column.width, 10)}%` : parseInt(column.width, 10)) : '*'
    );
    
    // Determine orientation based on number of columns
    const isLandscape = columns.length > 6;
    
    // Create document definition
    const docDefinition = {
      content: [
        { text: title, style: 'header' },
        { text: new Date().toLocaleString(), alignment: 'right', margin: [0, 0, 0, 10] },
        
        // Add chart if provided
        chartImageData ? {
          image: chartImageData,
          width: isLandscape ? 700 : 500,
          alignment: 'center',
          margin: [0, 20, 0, 20]
        } : {},
        
        // Add table
        {
          table: {
            headerRows: 1,
            widths: widths,
            body: body
          },
          margin: [0, 20, 0, 0]
        }
      ],
      styles: {
        header: {
          fontSize: 18,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        tableHeader: {
          bold: true,
          fontSize: 12,
          color: 'black'
        }
      },
      defaultStyle: {
        fontSize: 10
      },
      footer: (currentPage, pageCount) => {
        return { 
          text: `Page ${currentPage} of ${pageCount}`,
          alignment: 'center' 
        };
      },
      pageSize: 'A4',
      pageOrientation: isLandscape ? 'landscape' : 'portrait',
      pageMargins: [40, 60, 40, 60]
    };

    // Generate and download PDF
    pdfMake.createPdf(docDefinition).download(`${filename}.pdf`);
  }
}