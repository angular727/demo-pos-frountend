import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  async generateLedgerPdf(elementId: string, fileName: string): Promise<boolean> {
    const element = document.getElementById(elementId);
    if (!element) return false;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: 800,        // template 750px + margin
        windowHeight: element.scrollHeight,
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const A4_W = 210;
      const A4_H = 297;
      const MARGIN = 10;
      const printW = A4_W - MARGIN * 2;
      const printH = A4_H - MARGIN * 2;
      const totalHeightMM = (canvas.height / canvas.width) * printW;

      if (totalHeightMM <= printH) {
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', MARGIN, MARGIN, printW, totalHeightMM, undefined, 'FAST');
      } else {
        const pxPerMM = canvas.width / printW;
        const pageHeightPx = printH * pxPerMM;
        let sourceY = 0;
        let pageNum = 0;

        while (sourceY < canvas.height) {
          const sliceH = Math.min(pageHeightPx, canvas.height - sourceY);
          const slice = document.createElement('canvas');
          slice.width = canvas.width;
          slice.height = sliceH;
          slice.getContext('2d')!.drawImage(canvas, 0, sourceY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          const sliceHMM = (sliceH / canvas.height) * totalHeightMM;
          if (pageNum > 0) pdf.addPage();
          pdf.addImage(slice.toDataURL('image/png'), 'PNG', MARGIN, MARGIN, printW, sliceHMM, undefined, 'FAST');
          sourceY += sliceH;
          pageNum++;
        }
      }

      pdf.save(`${fileName}.pdf`);
      return true;
    } catch (error) {
      console.error('PDF generation failed:', error);
      return false;
    }
  }
}