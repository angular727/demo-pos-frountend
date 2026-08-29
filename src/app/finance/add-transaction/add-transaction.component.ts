import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GenericService } from 'src/app/services/utilities/generic.service';

import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';


@Component({
  selector: 'app-add-transaction',
  templateUrl: './add-transaction.component.html',
  styleUrls: ['./add-transaction.component.scss']
})
export class AddTransactionComponent implements OnInit {
  @Input() message: any;
  transactionForm: FormGroup;
  options: any[] = [];
  bindLabel: string;
  paymentAccounts: any[];
  isSubmitting: boolean = false;
  editMode: boolean = false
// minDate:any;
  constructor(
    private formBuilder: FormBuilder,
    private genericService: GenericService,
    private popupService: PopupService,
    public ngbActiveModal: NgbActiveModal
  ) {}

  ngOnInit(): void {
  
    this.genericService.getAll(apiType.paymentAccount).subscribe({
      next: (data) => {
        this.paymentAccounts = data;
      },
      error: (err) => {
        console.error('Error fetching payment accounts:', err);
      },
    });
  //  const today = new Date();
  //   this.minDate = today.toISOString().split('T')[0];
    this.createForm();
      
    if(this.message?._id){
      // if(this.message?.reason === 'invoice' || this.message?.reason === 'editInvoice') {
      //   console.log('Cannot edit this Transaction, You can edit the invoice instead. invoice no: ' + this.message.reasonReadableNo);
      // alert('Cannot edit this Transaction, You can edit the invoice instead. invoice no: ' + this.message.reasonReadableNo)
      //   return
      // }
    


      this.editMode = true
      this.transactionForm.patchValue(this.message)
          if(this.message.debit){ 
     this.transactionForm.patchValue({
          type: 'debit', amount: this.message.debit
        })
        }
      if(this.message.credit) {
        this.transactionForm.patchValue({
          type: 'credit', amount: this.message.credit
        })
      }
  
        if(this.message.transactionDate){
          console.log('this.message.transactionDate', this.message.transactionDate);
           this.transactionForm.patchValue({
          transactionDate: this.formatDate(this.message.transactionDate)
        })
          
        }
      
      console.log('  this.transactionForm.value',   this.transactionForm.value);
    }
  }
   

  createForm() {
    this.transactionForm = this.formBuilder.group({
      payee: [''],
      amount: ['', [Validators.required, Validators.min(0)]],
      paymentMethod: ['', Validators.required],
      paymentDetails: [''],
      description: [''],
      entityId: [''],
      reason: ['', Validators.required],
      reasonId: ['', Validators.required],
      entityName: [''],
      entityType: [''],
      reasonReadableNo: [''],
      paymentMadeBy: [''],
      type: ['', Validators.required], // 'debit' or 'credit'
      credit: [0],
      debit: [0],
      transactionDate: [this.formatDate(new Date()), Validators.required]
      //  transactionDate: [this.minDate, Validators.required]
    });
    
  }
// convenience getter for date input (just the yyyy-MM-dd part)
// Helper method to format date for input[type="date"]
private formatDate(date: Date | string): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
  onReasonSelect(): void {
    const reason = this.transactionForm.get('reason').value;
    this.transactionForm.patchValue({
      type: '',
      reasonId: '',
      entityId: '',
      entityType: '',
      reasonReadableNo: '',
      amount: null,
      paymentMethod: '',
      paymentDetails: '',
      description: '',
    });
    this.options = [];
    const bindLabels = {
      customerTransaction: 'name',
      supplierTransaction: 'name',
      expenseTransaction: 'name',
      accountTransaction: 'accountTitle',
      customerOpeningBalance: 'name',
      supplierOpeningBalance: 'name',
    };
    this.bindLabel = bindLabels[reason] || 'name';
    this.onSearch({ term: '' });
  }

  onTransactionTypeChange(): void {
    this.transactionForm.patchValue({
      reasonId: '',
      entityId: '',
      entityType: '',
      reasonReadableNo: '',
      amount: null,
      paymentMethod: '',
      paymentDetails: '',
      description: '',
    });
    this.options = [];
    this.onSearch({ term: '' });
  }

  getSearchLabel(): string {
    const reason = this.transactionForm.get('reason').value;
    const labels = {
      customerTransaction: 'Customer',
      supplierTransaction: 'Supplier',
      expenseTransaction: 'Expense',
      accountTransaction: 'Account',
      customerOpeningBalance: 'Customer',
      supplierOpeningBalance: 'Supplier',
    };
    return labels[reason] || 'Entity';
  }

  getAmountPlaceholder(): string {
    return this.transactionForm.get('type').value === 'credit'
      ? 'Amount received'
      : 'Amount paid';
  }

  onSearch(search: any): void {
    let query: any = {};
    let localApiType: string = '';
    let searchTerm = search.term || '';

    if (this.transactionForm.get('reason').value) {
      if (this.transactionForm.get('reason').value === 'customerTransaction' || 
          this.transactionForm.get('reason').value === 'customerOpeningBalance') {
        query.name = searchTerm;
        localApiType = apiType.customer;
      } else if (this.transactionForm.get('reason').value === 'supplierTransaction' || 
                 this.transactionForm.get('reason').value === 'supplierOpeningBalance') {
        query.name = searchTerm;
        localApiType = apiType.supplier;
      } else if (this.transactionForm.get('reason').value === 'accountTransaction') {
        query.accountTitle = searchTerm;
        localApiType = apiType.paymentAccount;
      } else if (this.transactionForm.get('reason').value === 'expenseTransaction') {
        query.name = searchTerm;
        localApiType = apiType.expense;
      }

      this.genericService.getAllWithQuery(localApiType, query).subscribe({
        next: (results) => {
          this.options = results;
        },
        error: (error) => {
          console.error('Search error:', error);
        },
      });
    } else {
      this.options = [];
    }
  }

  onProductSelect(selectedProduct): void {
    let obj = {};
    const reason = this.transactionForm.get('reason').value;
    if (reason === 'customerTransaction' || reason === 'customerOpeningBalance') {
      obj = {
        reasonReadableNo: selectedProduct.name,
        entityType: 'Customer',
        entityId: selectedProduct._id,
        entityName: selectedProduct.name,
      };
    } else if (reason === 'supplierTransaction' || reason === 'supplierOpeningBalance') {
      obj = {
        reasonReadableNo: selectedProduct.name,
        entityType: 'Supplier',
        entityId: selectedProduct._id,
        entityName: selectedProduct.name,
      };
    } else if (reason === 'accountTransaction') {
      obj = {
        reasonReadableNo: selectedProduct.accountTitle,
        entityType: 'Payment',
        entityId: selectedProduct._id,
        entityName: selectedProduct.accountTitle,
      };
    } else if (reason === 'expenseTransaction') {
      obj = {
        reasonReadableNo: selectedProduct.name,
        entityType: 'Expense',
        entityId: selectedProduct._id,
        entityName: selectedProduct.name,
      };
    }
    this.transactionForm.patchValue(obj);
  }

  onSubmit(): void {

   

     // Convert the date string back to ISO format
 
    
    if (this.transactionForm.valid) {
      this.isSubmitting = true;
      const formValue = { ...this.transactionForm.value };
       const isoDate = new Date(formValue.transactionDate).toISOString();
      formValue.transactionDate = isoDate;
      formValue.credit = formValue.type === 'credit' ? formValue.amount :   formValue.credit ;
      formValue.debit = formValue.type === 'debit' ? formValue.amount : formValue.debit;
 console.log('this.transactionForm.value', formValue);

      if(!this.editMode){
         this.genericService.create(apiType.transaction, formValue).subscribe({
        next: (data) => {
          this.isSubmitting = false;
          this.ngbActiveModal.close(data);
          this.popupService.openModal({ success: true }, 'Transaction added successfully');
        },
        error: (err) => {
          this.isSubmitting = false;
          this.popupService.openModal({ error: true }, 'Failed to add transaction');
          console.error('Submission error:', err);
        },
      });
      }else{
        this.genericService.updateById(apiType.transaction, formValue, this.message._id).subscribe({
          next: (data) => {
            this.isSubmitting = false;
            this.ngbActiveModal.close(data);
            this.popupService.openModal({ success: true }, 'Transaction updated successfully');
          },
          error: (err) => {
            this.isSubmitting = false;
            this.popupService.openModal({ error: true }, 'Failed to update transaction');
            console.error('Submission error:', err);
          },
        });
      }
     
    } else {
      this.popupService.openModal({ error: true }, 'Please complete all required fields');
      this.transactionForm.markAllAsTouched();
    }
  }

  closeModal(): void {
    this.ngbActiveModal.dismiss('Cross Close');
  }
}