import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PdfService } from '../salesman-ledger-detail/pdf.service';

@Component({
  selector: 'app-customer-khata-ledger-detail',
  templateUrl: './customer-khata-ledger-detail.component.html'
})
export class CustomerKhataLedgerDetailComponent implements OnInit {

  @ViewChild('txnModal')    txnModal!:    TemplateRef<any>;
  @ViewChild('deleteModal') deleteModal!: TemplateRef<any>;

  customerId  = '';
  customer:   any = {};
  loading     = false;
  saving      = false;
  pdfLoading  = false;

  transactions: any[] = [];
  totalItems   = 0;
  pageSize     = 5000;
  currentPage  = 1;
  openingBalance = 0;

  allTimeTotalDebit  = 0;
  allTimeTotalCredit = 0;
  allTimeNetBalance  = 0;

  startDate = '';
  endDate   = '';

  editMode  = false;
  editTxnId = '';
  txnForm: any = this.blankTxn();
  deleteTarget: any = null;

  private modalRef!: NgbModalRef;
  toast = { show: false, msg: '', type: 'success' };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gs: GenericService,
    private modal: NgbModal,
    private pdfService: PdfService
  ) {}

  ngOnInit(): void {
    this.customerId = this.route.snapshot.params['id'];
    if (this.customerId) {
      this.setDefaultDates();
      this.loadLedger();
    } else {
      this.router.navigate(['/people/customer-khata-list']);
    }
  }

  setDefaultDates(): void {
    const now = new Date();
    this.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    this.endDate = now.toISOString().split('T')[0];
  }

  loadLedger(): void {
    this.loading = true;
    const params: any = { startDate: this.startDate, endDate: this.endDate };

    this.gs.getPaginatedWithQuery(`customer-khata/ledger/${this.customerId}`, this.pageSize, this.currentPage, params, 'asc').subscribe({
      next: (res: any) => {
        this.customer           = res.customer           || {};
        this.allTimeTotalDebit  = res.allTimeTotalDebit  || 0;
        this.allTimeTotalCredit = res.allTimeTotalCredit || 0;
        this.allTimeNetBalance  = res.allTimeNetBalance  || 0;
        this.totalItems         = res.totalItems         || 0;
        this.openingBalance     = res.openingBalance     || 0;

        let currentBal = this.openingBalance;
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

  applyFilter() { this.currentPage = 1; this.loadLedger(); }

  resetFilter(): void {
    this.setDefaultDates();
    this.applyFilter();
  }

  goBack() {
    this.router.navigate(['/people/customer-khata-list']);
  }

  openAddModal() {
    this.editMode = false;
    this.txnForm = this.blankTxn();
    this.txnForm.date = new Date().toISOString().split('T')[0];
    this.modalRef = this.modal.open(this.txnModal, { size: 'md', centered: true });
  }

  saveTxn(): void {
    // Validation with VISIBLE feedback
    if (!this.txnForm.date) {
      this.showToast('Date zaroori hai', 'danger');
      return;
    }

    const amt = Number(this.txnForm.amount);
    if (!amt || amt <= 0) {
      this.showToast('Amount zaroori hai aur 0 se zyada hona chahiye', 'danger');
      return;
    }

    this.saving = true;

    const payload = {
      customerId:  this.customerId,
      date:        this.txnForm.date,
      invoiceNo:   this.txnForm.invoiceNo,
      description: this.txnForm.description,
      debit:  this.txnForm.type === 'debit'  ? amt : 0,
      credit: this.txnForm.type === 'credit' ? amt : 0
    };

    const req$ = this.editMode
      ? this.gs.updateById('customer-khata/ledger/update', payload, this.editTxnId)
      : this.gs.create('customer-khata/ledger/add', payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.modalRef.close();
        this.loadLedger();
        this.showToast('Entry save ho gayi!', 'success');
      },
      error: (err) => {
        this.saving = false;
        this.showToast(err?.error?.message || 'Save fail hua, dobara try karein', 'danger');
      }
    });
  }

  openEditModal(t: any): void {
    this.editMode = true;
    this.editTxnId = t._id;
    this.txnForm = {
      date: t.date ? new Date(t.date).toISOString().split('T')[0] : '',
      invoiceNo: t.invoiceNo || '',
      description: t.description || '',
      amount: t.debit > 0 ? t.debit : t.credit,
      type: t.debit > 0 ? 'debit' : 'credit'
    };
    this.modalRef = this.modal.open(this.txnModal, { size: 'md', centered: true });
  }

  confirmDelete(t: any): void {
    this.deleteTarget = t;
    this.modalRef = this.modal.open(this.deleteModal, { size: 'sm', centered: true });
  }

  doDelete(): void {
    this.gs.deleteSingle('customer-khata/ledger/delete', this.deleteTarget._id).subscribe({
      next: () => {
        this.modalRef.close();
        this.loadLedger();
        this.showToast('Entry delete kar di gayi', 'success');
      },
      error: () => {
        this.showToast('Delete fail hua', 'danger');
      }
    });
  }

  downloadPdf(): void {
    this.pdfLoading = true;
    const fileName = `Khata-${this.customer?.name || 'Customer'}`;
    this.pdfService.generateLedgerPdf('pdf-print-template', fileName).then(success => {
      this.pdfLoading = false;
      this.showToast(success ? 'PDF Downloaded' : 'PDF Failed', success ? 'success' : 'danger');
    });
  }

  blankTxn() {
    return { date: '', invoiceNo: '', description: '', amount: 0, type: 'debit' };
  }

  showToast(msg: string, type: string) {
    this.toast = { show: true, msg, type };
    setTimeout(() => this.toast.show = false, 3000);
  }

  formatNum(n: number) {
    return Number(n || 0).toLocaleString('en-PK');
  }
}