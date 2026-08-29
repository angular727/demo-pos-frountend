import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

@Component({
  selector: 'app-customer-khata-list',
  templateUrl: './customer-khata-list.component.html'
})
export class CustomerKhataListComponent implements OnInit {

  @ViewChild('customerModal') customerModal!: TemplateRef<any>;
  @ViewChild('deleteModal')   deleteModal!:   TemplateRef<any>;

  customers:  any[] = [];
  totalItems  = 0;
  pageSize    = 50;
  currentPage = 1;
  loading     = false;
  saving      = false;
  editMode    = false;
  editId      = '';

  // Search filter
  searchTerm = ''; 
  formData: any = this.blankForm();
  deleteTarget: any = null;
  private modalRef!: NgbModalRef;
  toast = { show: false, msg: '', type: 'success' };

  constructor(private gs: GenericService, private modal: NgbModal, private router: Router) {}

  ngOnInit(): void { 
    this.loadCustomers(); 
  }

  loadCustomers(): void {
    if (this.loading) return;
    this.loading = true;

    // Backend route matching: /customer-khata/list
    // Query param 'search' will look into Name, Phone, and CNIC (as per backend logic)
    const queryParams = { search: this.searchTerm };

    this.gs.getPaginatedWithQuery('customer-khata/list', this.pageSize, this.currentPage, queryParams, 'desc').subscribe({
      next: (res: any) => {
        const newData = res.data || [];
        this.customers = this.currentPage === 1 ? newData : [...this.customers, ...newData];
        this.totalItems = res.totalItems || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showToast('Data load fail hua', 'danger');
      }
    });
  }

  onScroll(event: any): void {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      if (!this.loading && this.customers.length < this.totalItems) {
        this.currentPage++;
        this.loadCustomers();
      }
    }
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.customers = [];
    this.loadCustomers();
  }

  openAddModal(): void {
    this.editMode = false;
    this.formData = this.blankForm();
    this.modalRef = this.modal.open(this.customerModal, { size: 'lg', backdrop: 'static' });
  }

  openEditModal(c: any): void {
    this.editMode = true;
    this.editId   = c._id;
    this.formData = { ...c };
    this.modalRef = this.modal.open(this.customerModal, { size: 'lg', backdrop: 'static' });
  }

  saveCustomer(): void {
    if (!this.formData.name) return;
    this.saving = true;
    
    const req$ = this.editMode 
      ? this.gs.updateById('customer-khata/update', this.formData, this.editId) 
      : this.gs.create('customer-khata/add', this.formData);

    req$.subscribe({
      next: () => {
        this.modalRef.close();
        this.showToast('Saved!', 'success');
        this.onSearchChange(); 
        this.saving = false;
      },
      error: () => this.saving = false
    });
  }

  confirmDelete(c: any) { 
    this.deleteTarget = c; 
    this.modalRef = this.modal.open(this.deleteModal, { centered: true, size: 'sm' }); 
  }

  doDelete() {
    this.gs.deleteSingle('customer-khata/delete', this.deleteTarget._id).subscribe(() => {
      this.modalRef.close();
      this.onSearchChange();
    });
  }

  goToLedger(c: any) {
    this.router.navigate(['people/customer-ledger', c._id]);
  }

  // Footer totals — abhi jitne customers load ho chuke hain unka sum
  // (backend ye summary nahi bhejta, is liye loaded data se calculate kiya)
  get totalDebitSum(): number {
    return this.customers.reduce((sum, c) => sum + (c.totalDebit || 0), 0);
  }
  get totalCreditSum(): number {
    return this.customers.reduce((sum, c) => sum + (c.totalCredit || 0), 0);
  }
  get netBalanceSum(): number {
    return this.totalDebitSum - this.totalCreditSum;
  }

  blankForm() { 
    return { name: '', phone: '', cnic: '', address: '', openingBalance: 0, active: true }; 
  }

  showToast(msg: string, type: string) { 
    this.toast = { show: true, msg, type }; 
    setTimeout(() => this.toast.show = false, 3000); 
  }

  formatNum(n: number) { return Number(n || 0).toLocaleString('en-PK'); }

  exportToExcel(): void {
    if (this.customers.length === 0) return;
    const reportToExport = this.customers.map(c => ({
      'Name': c.name,
      'Phone': c.phone || '',
      'CNIC': c.cnic || '',
      'Address': c.address || '',
      'Total Debit': c.totalDebit || 0,
      'Total Credit': c.totalCredit || 0,
      'Net Balance': c.netBalance || 0
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportToExport);
    const workbook: XLSX.WorkBook = { Sheets: { 'Customer Khata': worksheet }, SheetNames: ['Customer Khata'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveAsExcelFile(excelBuffer, 'Customer_Khata_List');
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, fileName + '_' + new Date().getTime() + '.xlsx');
  }

  exportToPdf(): void {
    if (this.customers.length === 0) return;

    const doc = new jsPDF('l', 'mm', 'a4');

    doc.setFontSize(14);
    doc.text('Customer Khata List', 14, 12);
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text('Generated: ' + new Date().toLocaleString('en-PK'), 14, 18);

    const body = this.customers.map(c => [
      c.name || '---',
      c.phone || '---',
      c.cnic || '---',
      c.address || '---',
      this.formatNum(c.totalDebit),
      this.formatNum(c.totalCredit),
      this.formatNum(c.netBalance)
    ]);

    (doc as any).autoTable({
      startY: 23,
      head: [['Name', 'Phone', 'CNIC', 'Address', 'Total Debit', 'Total Credit', 'Net Balance']],
      body,
      foot: [['', '', '', 'Total', this.formatNum(this.totalDebitSum), this.formatNum(this.totalCreditSum), this.formatNum(this.netBalanceSum)]],
      theme: 'grid',
      headStyles: { fillColor: [33, 37, 41], fontSize: 9 },
      footStyles: { fillColor: [33, 37, 41], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right' }
      }
    });

    doc.save('Customer_Khata_List_' + new Date().getTime() + '.pdf');
  }
}