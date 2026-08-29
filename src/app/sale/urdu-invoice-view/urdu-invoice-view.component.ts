import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-urdu-invoice-view',
  templateUrl: './urdu-invoice-view.component.html',
  styleUrls: ['./urdu-invoice-view.component.scss']
})
export class UrduInvoiceViewComponent implements OnInit {
  invoiceData: any;
  currentLang: 'ur' | 'en' = 'ur';
  invoiceId: string | null = null;
  isLoading: boolean = false;

  // Sale kis user ki id se bani hai us hisaab se Urdu invoice ka shop name
  // (columns.ts mein isi user id ko 'IB_Traders' ke naam se dikhaya jata hai)
  private readonly IB_TRADERS_USER_ID = '6979e305da5ed118ab9fb0d9';
  get shopNameUrdu(): string {
    return this.invoiceData?.user === this.IB_TRADERS_USER_ID
      ? 'الہی بخش ٹریڈرز'
      : 'الہی بخش گروسری اسٹور';
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private genericService: GenericService
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.invoiceData = navigation?.extras?.state?.['invoiceData'] || history.state.invoiceData;
  }

  ngOnInit(): void {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    
    if (this.invoiceId && !this.invoiceData) {
      this.isLoading = true;
      this.genericService.getSingle(apiType.sale, this.invoiceId).subscribe((res: any) => {
        this.invoiceData = res;
        console.log("Fetched Invoice Data:", this.invoiceData);
        this.ensureCustomerRef(); // کسٹمر ڈیٹا چیک کریں
        this.groupInvoiceItems(); 
        this.updateCreatedAt();
        this.isLoading = false;
      }, (error) => {
        console.error("Error fetching invoice data:", error);
        this.isLoading = false;
      });
    } else {
      if (!this.invoiceData) {
        this.invoiceData = {};
      }
      this.ensureCustomerRef(); // کسٹمر ڈیٹا چیک کریں
      this.groupInvoiceItems();
      this.updateCreatedAt();
    }
  }

  // اس فنکشن سے یقینی بنائیں گے کہ ان پٹ باکسز خالی نہ ہوں یا ایرر نہ دیں
  ensureCustomerRef(): void {
    if (this.invoiceData && !this.invoiceData.customerRef) {
      this.invoiceData.customerRef = { name: 'Walking', phone: '03000000000' };
    }
  }

  updateCreatedAt(): void {
    if (this.invoiceData && !this.invoiceData.createdAt) {
      this.invoiceData.createdAt = new Date(); 
    }
  }

  setLanguage(lang: 'en' | 'ur') {
    this.currentLang = lang;
  }

  printPage(): void {
    window.print();
  }

  goBack(n: any): void {
    if (n === 1) {
      this.router.navigate(['/sale/saleList']);
      return;
    }
    this.router.navigate(['/sale/new-sale']);
  }

  groupInvoiceItems(): void {
    if (!this.invoiceData || !this.invoiceData.saleDetail) return;

    const scanOrderData = [...this.invoiceData.saleDetail];
    const groupedItems = scanOrderData.reduce((acc: any[], current: any) => {
      const existingItem = acc.find(item => 
        (item.productRef?._id || item.productRef) === (current.productRef?._id || current.productRef)
      );

      if (existingItem) {
        existingItem.saleQuantity = Number(existingItem.saleQuantity) + Number(current.saleQuantity);
        existingItem.saleDiscount = Number(existingItem.saleDiscount || 0) + Number(current.saleDiscount || 0);
        existingItem.totalPrice = Number(existingItem.totalPrice || 0) + Number(current.totalPrice || 0);
      } else {
        acc.push({ ...current });
      }
      return acc;
    }, []);

    this.invoiceData.saleDetail = groupedItems;
  }

  async downloadPDF(): Promise<void> {
    const element = document.querySelector('.invoice-card') as HTMLElement;
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const clonedInvoice = clonedDoc.querySelector('.invoice-card') as HTMLElement;
          if (clonedInvoice) {
            const tables = clonedInvoice.querySelectorAll('table');
            tables.forEach((table: any) => {
              if (table.classList.contains('table-bordered')) {
                table.style.borderCollapse = 'collapse';
                table.style.border = '1px solid #000';
                const cells = table.querySelectorAll('th, td');
                cells.forEach((cell: any) => {
                  cell.style.border = '1px solid #000';
                  cell.style.padding = '2px';
                });
              } else {
                table.style.border = 'none';
                const infoCells = table.querySelectorAll('th, td');
                infoCells.forEach((cell: any) => {
                  cell.style.border = 'none';
                });
              }
            });
            clonedInvoice.style.color = '#000';
          }
        }
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdfWidth = 80; 
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      const fileName = `Invoice-${this.invoiceData?.orderNo || 'Receipt'}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('PDF Generation Error:', error);
    }
  }









async shareWhatsAppMessage(): Promise<void> {
  const phone = this.invoiceData?.customerRef?.phone;
  if (!phone || phone === '03000000000') {
    alert("Bhai, pehle customer ka phone number enter karein!");
    return;
  }

  // Phone number format set karein
  let cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.startsWith('0')) cleanPhone = '92' + cleanPhone.substring(1);
  if (!cleanPhone.startsWith('92')) cleanPhone = '92' + cleanPhone;

  // 1. Items ki list (Item-wise Discount ke saath)
  let itemsList = "";
  this.invoiceData.saleDetail.forEach((item: any, index: number) => {
    const pName = item.productName.toUpperCase();
    const qty = item.saleQuantity;
    const price = item.salePrice;
    const disc = item.saleDiscount || 0; // Item ka discount
    const total = item.totalPrice;

    // Formatting: Item ka naam bold aur uske niche details seedhi line mein
    itemsList += `*${index + 1}. ${pName}*\n`;
    itemsList += `\`   Price:${price} Qty:${qty} Disc:${disc}\` \n`;
    itemsList += `\`   Item Total: Rs. ${total}\` \n\n`;
  });

  // 2. Date and Time
  const currentDateTime = new Date().toLocaleString('en-GB', { 
    day: '2-digit', month: 'short', year: 'numeric', 
    hour: '2-digit', minute: '2-digit', hour12: true 
  });

  // 3. Professional Message Design (No Emojis)
  const message = `
*ILAHI BAKHSH GROCERY STORE*
0303-2845756 | 0307-8113348
------------------------------------------
*OFFICIAL DIGITAL RECEIPT*
------------------------------------------
INV NO : #${this.invoiceData.orderNo}
DATE   : ${currentDateTime}
CUST   : ${this.invoiceData?.customerRef?.name || 'Customer'}
------------------------------------------

*ITEMS PURCHASED:*
${itemsList}
------------------------------------------
*BILLING SUMMARY:*
Sub Total:      Rs. ${this.invoiceData.subTotal}
Total Discount: Rs. ${this.invoiceData.totalDiscount || 0}
------------------------------------------
*GRAND TOTAL:    Rs. ${this.invoiceData.grandTotal}*
------------------------------------------
Paid Amount:    Rs. ${this.invoiceData.receivedAmount}
${this.invoiceData.remainingAmount > 0 ? `*Balance Due:   Rs. ${this.invoiceData.remainingAmount}*` : '*Status:        Fully Paid*'}

*THANK YOU FOR YOUR BUSINESS!*
  `;

  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message.trim())}`;
  window.open(waUrl, '_blank');
}


}