import { Component, OnInit, TemplateRef, ViewChild, Inject } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

@Component({
  selector: 'app-salesman-ledger',
  templateUrl: './salesman-ledger.component.html'
})
export class SalesmanLedgerComponent implements OnInit {
transactions: any[] = [];
  summary: any = { totalDebit: 0, totalCredit: 0, netBalance: 0 };

  // Pagination
  page: number = 1;
  pageSize: number = 20;
  totalItems: number = 0;

  // Filters
  startDate: string = '';
  endDate: string = '';
  loading: boolean = false;
  loadingMore: boolean = false;

  constructor(private genericService: GenericService) { }

  ngOnInit(): void {
    this.setFilter('today'); // By default aaj ka data dikhao
  }


  setFilter(type: string) {
    const today = new Date();
    this.page = 1; // Filter change par page 1 kar dein

    if (type === 'today') {
      this.startDate = this.formatDate(today);
      this.endDate = this.formatDate(today);
    } 
    else if (type === 'week') {
      const lastWeek = new Date();
      lastWeek.setDate(today.getDate() - 7);
      this.startDate = this.formatDate(lastWeek);
      this.endDate = this.formatDate(today);
    }
    else if (type === 'all') {
      this.startDate = '';
      this.endDate = '';
    }
    
    this.fetchReport();
  }

// Date ko YYYY-MM-DD format mein convert karne ke liye (taake Backend ko samajh aaye)
formatDate(date: Date) {
  const d = new Date(date);
  let month = '' + (d.getMonth() + 1);
  let day = '' + d.getDate();
  const year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-');
}

// Filter Apply karne ka button call
// append=false: filter/date change -> list replace hoti hai
// append=true: scroll se agla batch aata hai -> list ke end mein add hota hai
fetchReport(append: boolean = false) {
  if (append) {
    this.loadingMore = true;
  } else {
    this.loading = true;
  }

  // URL params mein date bhejna
  const params = {
    startDate: this.startDate,
    endDate: this.endDate
  };

  const typePath = 'salesman/reports/master-ledger';

  this.genericService.getPaginatedWithQuery(typePath, this.pageSize, this.page, params, 'desc')
    .subscribe(res => {
      const newData = res.data || [];
      this.transactions = append ? [...this.transactions, ...newData] : newData;
      this.summary = res.summary;
      this.totalItems = res.totalItems;
      this.loading = false;
      this.loadingMore = false;
    });
}

// Table container ke scroll par lagta hai. Neeche ke qareeb pohanchte hi
// agla page load karke transactions mein append kar deta hai
// (ngb-pagination Previous/Next ki jagah).
onTableScroll(event: Event) {
  const el = event.target as HTMLElement;
  const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 100;
  const totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));

  if (nearBottom && !this.loadingMore && !this.loading && this.page < totalPages) {
    this.page++;
    this.fetchReport(true);
  }
}

exportToPdf(): void {
  if (this.transactions.length === 0) return;

  const doc = new jsPDF('l', 'mm', 'a4');

  doc.setFontSize(14);
  doc.text('Market Master Report', 14, 12);
  doc.setFontSize(9);
  doc.setTextColor(100);
  const rangeLabel = this.startDate && this.endDate ? `${this.startDate} to ${this.endDate}` : 'All Time';
  doc.text('Period: ' + rangeLabel + '  |  Generated: ' + new Date().toLocaleString('en-PK'), 14, 18);

  const body = this.transactions.map(t => [
    t.date ? new Date(t.date).toLocaleDateString('en-GB') : '---',
    t.salesman?.name || '---',
    t.salesman?.supplierCompany || '---',
    t.description || '---',
    t.debit > 0 ? Number(t.debit).toLocaleString('en-PK') : '-',
    t.credit > 0 ? Number(t.credit).toLocaleString('en-PK') : '-'
  ]);

  (doc as any).autoTable({
    startY: 23,
    head: [['Date', 'Salesman', 'Company', 'Description', 'Debit (Maal)', 'Credit (Cash)']],
    body,
    foot: [['', '', '', 'Total', Number(this.summary.totalDebit || 0).toLocaleString('en-PK'), Number(this.summary.totalCredit || 0).toLocaleString('en-PK')]],
    theme: 'grid',
    headStyles: { fillColor: [33, 37, 41], fontSize: 9 },
    footStyles: { fillColor: [33, 37, 41], fontSize: 9 },
    bodyStyles: { fontSize: 8 },
    columnStyles: {
      4: { halign: 'right' },
      5: { halign: 'right' }
    }
  });

  doc.save('Market_Master_Report_' + new Date().getTime() + '.pdf');
}
}