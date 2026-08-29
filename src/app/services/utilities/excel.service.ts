// excel-download.service.ts
import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

@Injectable({
  providedIn: 'root',
})
export class ExcelDownloadService {
  constructor() {}

  exportToExcel(data: any[], columns: any[], fileName: string): void {
    // Prepare the data for Excel based on the columns definition
    const exportData = data.map((row) => {
      const rowData: any = {};
      columns.forEach((col) => {
        // Check if the column has a custom format function
        if (col.format && col.type === 'rowFormat') {
          rowData[col.header] = col.format(row);
        } else if (col.type === 'date') {
          // Format date if needed
          rowData[col.header] = row[col.field]
            ? new Date(row[col.field]).toLocaleDateString()
            : '';
        } else {
          rowData[col.header] = row[col.field] || '';
        }
      });
      return rowData;
    });

    // Create a worksheet from the data
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // Define the workbook
    const workbook: XLSX.WorkBook = {
      Sheets: { [fileName]: worksheet },
      SheetNames: [fileName],
    };

    // Generate Excel file buffer
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    // Save the file
    this.saveAsExcelFile(excelBuffer, fileName);
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    FileSaver.saveAs(data, `${fileName+ new Date().toISOString().slice(0, 10)}.xlsx`);
  }
}