import { Component, OnInit, TemplateRef, ViewChild, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PdfService } from './pdf.service';

@Component({
  selector: 'app-salesman-ledger-detail',
  templateUrl: './salesman-ledger-detail.component.html'
})
export class SalesmanLedgerDetailComponent implements OnInit {

  @ViewChild('txnModal')    txnModal!:    TemplateRef<any>;
  @ViewChild('deleteModal') deleteModal!: TemplateRef<any>;

  salesmanId  = '';
  salesman:   any = {};
  loading     = false;
  saving      = false;
  pdfLoading  = false;
  Math = Math; // Template mein absolute value ke liye

  // Table & Pagination
  transactions: any[] = [];
  totalItems   = 0;
  pageSize     = 5000; 
  currentPage  = 1;

  // Stats
  allTimeTotalDebit  = 0;
  allTimeTotalCredit = 0;
  allTimeNetBalance  = 0;

  // Date Filters
  startDate = '';
  endDate   = '';

  // Form handling
  editMode = false;
  editTxnId = '';
  txnForm: any = this.blankTxn();
  deleteTarget: any = null;
  private modalRef!: NgbModalRef;
  toast = { show: false, msg: '', type: 'success' };

  constructor(
    private route:   ActivatedRoute,
    private router:  Router,
    private gs:      GenericService,
    private modal:   NgbModal,
    private http:    HttpClient,
     private pdfService: PdfService,
    @Inject('baseURL') private baseURL: string
  ) {}

  ngOnInit(): void {
    this.salesmanId = this.route.snapshot.params['id'];
    if (this.salesmanId) { 
      this.setDefaultDates();
      this.loadLedger(); 
    } else {
      this.router.navigate(['/people/salesManList']);
    }
  }

  setDefaultDates(): void {
    const now = new Date();
    // Mahine ki pehli tareekh
    this.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    // Aaj ki tareekh
    this.endDate = now.toISOString().split('T')[0];
  }

loadLedger(): void {
  this.loading = true;
  
  const params: any = {};
  if (this.startDate) params.startDate = this.startDate;
  if (this.endDate)   params.endDate   = this.endDate;

  this.gs.getPaginatedWithQuery(`salesman/ledger/${this.salesmanId}`, this.pageSize, this.currentPage, params, 'asc').subscribe({
    next: (res: any) => {
      this.salesman           = res.salesman           || {};
      this.allTimeTotalDebit  = res.allTimeTotalDebit  || 0;
      this.allTimeTotalCredit = res.allTimeTotalCredit || 0;
      this.allTimeNetBalance  = res.allTimeNetBalance  || 0;
      this.totalItems         = res.totalItems         || 0;

      // NEW CODE: Ye line backend se opening balance utha kar variable mein save karegi
      this.openingBalance     = res.openingBalance || 0; 

      // Running balance calculation
      let currentBal = res.openingBalance || 0;
      this.transactions = (res.transactions || []).map((t: any) => {
        currentBal = currentBal + (t.debit || 0) - (t.credit || 0);
        return { ...t, runningBalance: currentBal };
      });

      this.loading = false;
    },
    error: () => {
      this.loading = false;
      this.showToast('Data load karne mein error aaya', 'danger');
    }
  });
}

  applyFilter(): void {
    this.currentPage = 1;
    this.loadLedger();
  }

  resetFilter(): void {
    this.setDefaultDates();
    this.applyFilter();
  }

  // --- ACTIONS ---

  openAddModal(): void {
    this.editMode = false;
    this.txnForm = this.blankTxn();
    this.txnForm.date = new Date().toISOString().split('T')[0];
    this.modalRef = this.modal.open(this.txnModal, { size: 'md', backdrop: 'static', centered: true });
  }

  openEditModal(t: any): void {
    this.editMode = true;
    this.editTxnId = t._id;
    this.txnForm = {
      date: t.date ? new Date(t.date).toISOString().split('T')[0] : '',
      invoiceNo: t.invoiceNo || '',
      description: t.description || '',
      debit: t.debit || 0,
      credit: t.credit || 0,
      type: t.debit > 0 ? 'debit' : 'credit'
    };
    this.modalRef = this.modal.open(this.txnModal, { size: 'md', backdrop: 'static', centered: true });
  }

  saveTxn(): void {
    const amt = this.txnForm.type === 'debit' ? Number(this.txnForm.debit) : Number(this.txnForm.credit);
    if (!amt || amt <= 0) { this.showToast('Amount 0 se zyada honi chahiye', 'danger'); return; }

    this.saving = true;
    const payload = {
      salesmanId:  this.salesmanId,
      date:        this.txnForm.date,
      invoiceNo:   this.txnForm.invoiceNo,
      description: this.txnForm.description,
      debit:       this.txnForm.type === 'debit' ? amt : 0,
      credit:      this.txnForm.type === 'credit' ? amt : 0,
      type:        this.txnForm.type
    };

    const req$ = this.editMode 
      ? this.gs.updateById('salesman/ledger/update', payload, this.editTxnId)
      : this.gs.create('salesman/ledger/add', payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.modalRef.close();
        this.loadLedger();
        this.showToast('Entry save ho gayi!', 'success');
      },
      error: (err) => {
        this.saving = false;
        this.showToast(err?.error?.message || 'Save fail hua', 'danger');
      }
    });
  }

  confirmDelete(t: any): void {
    this.deleteTarget = t;
    this.modalRef = this.modal.open(this.deleteModal, { size: 'sm', centered: true });
  }

  doDelete(): void {
    this.gs.deleteSingle('salesman/ledger/delete', this.deleteTarget._id).subscribe({
      next: () => {
        this.modalRef.close();
        this.loadLedger();
        this.showToast('Entry delete kar di gayi', 'success');
      }
    });
  }

  // downloadPdf(): void {
  //   this.pdfLoading = true;
  //   let url = `${this.baseURL}salesman/ledger/pdf/${this.salesmanId}`;
  //   if (this.startDate && this.endDate) {
  //     url += `?startDate=${this.startDate}&endDate=${this.endDate}`;
  //   }
    
  //   this.http.get(url, { responseType: 'blob' }).subscribe({
  //     next: (blob: Blob) => {
  //       const a = document.createElement('a');
  //       const objectUrl = URL.createObjectURL(blob);
  //       a.href = objectUrl;
  //       a.download = `Ledger-${this.salesman?.name || 'Salesman'}.pdf`;
  //       a.click();
  //       URL.revokeObjectURL(objectUrl);
  //       this.pdfLoading = false;
  //     },
  //     error: () => {
  //       this.pdfLoading = false;
  //       this.showToast('PDF Download fail hui', 'danger');
  //     }
  //   });
  // }

  // --- UTILS ---
  blankTxn() { return { date: '', invoiceNo: '', description: '', debit: 0, credit: 0, type: 'debit' }; }
  showToast(msg: string, type: string) { this.toast = { show: true, msg, type }; setTimeout(() => this.toast.show = false, 3000); }
  formatNum(n: number) { return Number(n || 0).toLocaleString('en-PK'); }
  formatDate(d: string) { return d ? new Date(d).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }
  goBack() { this.router.navigate(['/people/salesManList']); }












todayDate = new Date();
openingBalance = 0; // Ye loadLedger() mein res.openingBalance se set hoga


// Download Function
downloadPdf(): void {
    this.pdfLoading = true;
    const fileName = `Ledger-${this.salesman?.name || 'Salesman'}`;

    // Humne koi backend request nahi karni, sirf service call karni hai
    // Kyunke data pehle hi 'transactions' array mein maujood hai
    this.pdfService.generateLedgerPdf('pdf-print-template', fileName).then(success => {
        this.pdfLoading = false;
        if (success) {
            this.showToast('PDF Downloaded Successfully', 'success');
        } else {
            this.showToast('Failed to generate PDF', 'danger');
        }
    });
}
}