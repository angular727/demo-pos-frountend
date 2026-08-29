import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-salesman-list',
  templateUrl: './salesman-list.component.html'
})
export class SalesmanListComponent implements OnInit {

  @ViewChild('salesmanModal') salesmanModal!: TemplateRef<any>;
  @ViewChild('deleteModal')   deleteModal!:   TemplateRef<any>;

  salesmen:   any[] = [];
  totalItems  = 0;
  pageSize    = 60;
  currentPage = 1;
  loading     = false;
  pdfLoading  = false;
  saving      = false;
  editMode    = false;
  editId      = '';

  // Filter Variables
  filters = { name: '', company: '' };
  selectedDay = ''; 
  daysList = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
selectedPartyType = 'salesman';
  formData: any = this.blankForm();
  deleteTarget: any = null;
  private modalRef!: NgbModalRef;
  toast = { show: false, msg: '', type: 'success' };

  constructor(private gs: GenericService, private modal: NgbModal, private router: Router) {}

  ngOnInit(): void { 
    this.setToday();
    this.loadSalesmen(); 
  }

  setToday(): void {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayIndex = new Date().getDay();
    this.selectedDay = days[todayIndex];
  }

  loadSalesmen(): void {
    if (this.loading) return;
    this.loading = true;

    const queryParams = { 
      name: this.filters.name, 
      company: this.filters.company,
      day: this.selectedDay,
       partyType: this.selectedPartyType 
    };

    this.gs.getPaginatedWithQuery('salesman/list', this.pageSize, this.currentPage, queryParams, 'desc').subscribe({
      next: (res: any) => {
        const newData = res.data || [];
        // Agar pehla page hai to replace, warna purane data mein naya data add (append) karein
        this.salesmen = this.currentPage === 1 ? newData : [...this.salesmen, ...newData];
        this.totalItems = res.totalItems || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showToast('Data load fail hua', 'danger');
      }
    });
  }

  // Scroll event handler
  onScroll(event: any): void {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    // Agar user bottom se 10px door hai aur mazeed data available hai
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      if (!this.loading && this.salesmen.length < this.totalItems) {
        this.currentPage++;
        this.loadSalesmen();
      }
    }
  }

  filterByDay(day: string): void {
    this.selectedDay = day;
    this.resetAndLoad();
  }

  onSearchChange(): void {
    this.resetAndLoad();
  }

  clearFilters(): void {
    this.filters = { name: '', company: '' };
    this.setToday();
    this.resetAndLoad();
  }

  // Common function to reset list for new search/filter
  resetAndLoad(): void {
    this.currentPage = 1;
    this.salesmen = [];
    this.loadSalesmen();
  }

  onPageChange(p: number): void {
    this.currentPage = p;
    this.loadSalesmen();
  }

  // --- Modal Logic ---
  openAddModal(): void {
    this.editMode = false;
    this.formData = this.blankForm();
    this.modalRef = this.modal.open(this.salesmanModal, { size: 'lg', backdrop: 'static' });
  }

  openEditModal(s: any): void {
    this.editMode = true;
    this.editId   = s._id;
    this.formData = { ...s, visitDays: [...(s.visitDays || [])] };
    this.modalRef = this.modal.open(this.salesmanModal, { size: 'lg', backdrop: 'static' });
  }

  isDayChecked(day: string): boolean { return this.formData.visitDays?.includes(day); }

  onDayChange(day: string, e: any): void {
    if (e.target.checked) { this.formData.visitDays.push(day); } 
    else { this.formData.visitDays = this.formData.visitDays.filter((d: string) => d !== day); }
  }

  saveSalesman(): void {
    if (!this.formData.name) return;
    this.saving = true;
    const req$ = this.editMode ? this.gs.updateById('salesman/update', this.formData, this.editId) : this.gs.create('salesman/add', this.formData);
    req$.subscribe({
      next: () => {
        this.modalRef.close();
        this.showToast('Saved!', 'success');
        this.resetAndLoad(); // Refresh list
        this.saving = false;
      },
      error: () => this.saving = false
    });
  }

  confirmDelete(s: any) { this.deleteTarget = s; this.modalRef = this.modal.open(this.deleteModal, { centered: true, size: 'sm' }); }

  doDelete() {
    this.gs.deleteSingle('salesman/delete', this.deleteTarget._id).subscribe(() => {
      this.modalRef.close();
      this.resetAndLoad();
    });
  }

  goToLedger(s: any) { this.router.navigate(['people/salesman-ledger', s._id]); }

  // Footer totals — abhi jitne salesmen load ho chuke hain unka sum
  // (backend ye summary nahi bhejta, is liye loaded data se calculate kiya)
  get totalDebitSum(): number {
    return this.salesmen.reduce((sum, s) => sum + (s.totalDebit || 0), 0);
  }
  get totalCreditSum(): number {
    return this.salesmen.reduce((sum, s) => sum + (s.totalCredit || 0), 0);
  }
  get netBalanceSum(): number {
    return this.totalDebitSum - this.totalCreditSum;
  }

  // PDF Export — current filter (day/name/company) ka pura data, jitna list mein na bhi load hua ho
  async downloadPDF(): Promise<void> {
    if (this.pdfLoading) return;
    this.pdfLoading = true;
    try {
      const queryParams = {
        name: this.filters.name,
        company: this.filters.company,
        day: this.selectedDay,
        partyType: this.selectedPartyType
      };
      const res: any = await this.gs.getPaginatedWithQuery('salesman/list', 5000, 1, queryParams, 'desc').toPromise();
      const rows: any[] = res.data || [];

      const totalDebit = rows.reduce((s, r) => s + (r.totalDebit || 0), 0);
      const totalCredit = rows.reduce((s, r) => s + (r.totalCredit || 0), 0);
      const netBalance = totalDebit - totalCredit;
      const title = this.selectedPartyType === 'customer' ? 'کسٹمر لسٹ' : 'سیلزمین لسٹ';
      const dayLabel = this.selectedDay || 'تمام دن';

      const cell = 'border:1px solid #333;padding:2px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;line-height:1.1;';
      const ltrText = (v: any) => `<span dir="ltr" style="unicode-bidi:embed;display:inline-block;">${v ?? ''}</span>`;

      const colgroupHtml = `
        <colgroup>
          <col style="width:5%;"><col style="width:23%;"><col style="width:14%;"><col style="width:23%;">
          <col style="width:12%;"><col style="width:12%;"><col style="width:11%;">
        </colgroup>`;
      const theadHtml = `
        <thead>
          <tr style="background:#212529;color:#fff;">
            <th style="${cell}">#</th>
            <th style="${cell}">نام</th>
            <th style="${cell}">فون نمبر</th>
            <th style="${cell}">کمپنی</th>
            <th style="${cell}">کل ڈیبٹ</th>
            <th style="${cell}">کل کریڈٹ</th>
            <th style="${cell}">نیٹ بیلنس</th>
          </tr>
        </thead>`;

      const MAX_ROWS_PER_PAGE = 100;
      const numPages = Math.max(1, Math.ceil(rows.length / MAX_ROWS_PER_PAGE));
      const rowsPerPage = Math.ceil(rows.length / numPages); // rows ko sab pages mein barabar taqseem karo, aakhri page khali na bache
      const rowChunks: any[][] = [];
      for (let i = 0; i < rows.length; i += rowsPerPage) {
        rowChunks.push(rows.slice(i, i + rowsPerPage));
      }
      if (rowChunks.length === 0) rowChunks.push([]); // koi data na ho tab bhi 1 khali page bane

      const rowHtml = (r: any, idx: number) => `
        <tr>
          <td style="${cell}text-align:center;">${idx + 1}</td>
          <td style="${cell}text-align:right;">${ltrText(r.name || '')}</td>
          <td style="${cell}text-align:right;">${ltrText(r.phone || '')}</td>
          <td style="${cell}text-align:right;">${ltrText(r.supplierCompany || '')}</td>
          <td style="${cell}text-align:center;color:#c00;">${this.formatNum(r.totalDebit)}</td>
          <td style="${cell}text-align:center;color:#080;">${this.formatNum(r.totalCredit)}</td>
          <td style="${cell}text-align:center;">${this.formatNum(r.netBalance)}</td>
        </tr>`;

      const totalsCell = cell.replace('padding:2px 4px;', 'padding:6px 4px;');
      const totalsRowHtml = `
        <tr style="background:#212529;color:#fff;font-weight:bold;">
          <td colspan="4" style="${totalsCell}text-align:center;">کل (Total)</td>
          <td style="${totalsCell}text-align:center;">${this.formatNum(totalDebit)}</td>
          <td style="${totalsCell}text-align:center;">${this.formatNum(totalCredit)}</td>
          <td style="${totalsCell}text-align:center;">${this.formatNum(netBalance)}</td>
        </tr>`;

      const makeContainer = (html: string): HTMLDivElement => {
        const el = document.createElement('div');
        el.setAttribute('dir', 'rtl');
        el.style.position = 'fixed';
        el.style.top = '-99999px';
        el.style.left = '0';
        el.style.width = '1200px';
        el.style.background = '#fff';
        el.style.padding = '10px';
        el.style.fontFamily = "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', Arial, sans-serif";
        el.innerHTML = html;
        document.body.appendChild(el);
        return el;
      };

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 6;
      const usableWidth = pageWidth - margin * 2;

      for (let p = 0; p < rowChunks.length; p++) {
        const chunk = rowChunks[p];
        const isLastChunk = p === rowChunks.length - 1;
        let startIdx = 0;
        for (let k = 0; k < p; k++) startIdx += rowChunks[k].length;

        const chunkRowsHtml = chunk.map((r, i) => rowHtml(r, startIdx + i)).join('');
        const pageContainer = makeContainer(`
          <h3 style="text-align:center;margin:0 0 4px;font-size:13px;">${title} — ${dayLabel}${rowChunks.length > 1 ? ' (صفحہ ' + (p + 1) + '/' + rowChunks.length + ')' : ''}</h3>
          <table style="width:100%;border-collapse:collapse;font-size:8px;table-layout:fixed;">
            ${colgroupHtml}${theadHtml}
            <tbody>${chunkRowsHtml}</tbody>
            ${isLastChunk ? `<tfoot>${totalsRowHtml}</tfoot>` : ''}
          </table>`);

        const canvas = await html2canvas(pageContainer, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
        document.body.removeChild(pageContainer);

        const imgHeight = (canvas.height * usableWidth) / canvas.width;
        const imgData = canvas.toDataURL('image/png', 1.0);

        if (p > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, margin, usableWidth, imgHeight);
      }

      pdf.save(`SalesmanList-${dayLabel}-${Date.now()}.pdf`);
    } catch (err) {
      console.error('PDF Error', err);
      this.showToast('PDF download fail hua', 'danger');
    } finally {
      this.pdfLoading = false;
    }
  }

  blankForm() { return { name: '', phone: '', cnic: '', supplierCompany: '', visitDays: [], active: true }; }
  showToast(msg: string, type: string) { this.toast = { show: true, msg, type }; setTimeout(() => this.toast.show = false, 3000); }
  formatNum(n: number) { return Number(n || 0).toLocaleString('en-PK'); }
}