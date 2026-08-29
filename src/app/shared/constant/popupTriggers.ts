import { TableStylesComponent } from "../table-styles/table-style.component";
import { ErrorMessageComponent } from "../popup/error-message/error-message.component";
import { ImageViewComponent } from "../popup/image-view/image-view.component";

import { SucessMessagesComponent } from "../popup/sucess-messages/sucess-messages.component";
import { ViewPasswordComponent } from "../popup/view-password/view-password.component";
import { ComplaintDetailComponent } from "../popup/complaint-detail/complaint-detail.component";
import { AddProductComponent } from "src/app/products/add-product/add-product.component";
import { AddCustomerComponent } from "src/app/people/add-customer/add-customer.component";
import { ProductDetailComponent } from "../popup/product-detail/product-detail.component";
import { StockDetailComponent } from "../popup/stock-detail/stock-detail.component";
import { CustomerDetailComponent } from "../popup/customer-detail/customer-detail.component";
import { AddShippingComponent } from "src/app/shipping/add-shipping/add-shipping.component";
import { AddTasksComponent } from "src/app/alflah-feature/add-tasks/add-tasks.component";
import { PrintViewComponent } from "src/app/shipping/print-view/print-view.component";
import { AddAccountsComponent } from "src/app/finance/add-accounts/add-accounts.component";
import { AddCategoryComponent } from "src/app/settings/add-category/add-category.component";
import { AddBankComponent } from "src/app/settings/add-bank/add-bank.component";
import { AddCaseTypeComponent } from "src/app/settings/add-case-type/add-case-type.component";
import { AddCustomerTypeComponent } from "src/app/settings/add-customer-type/add-customer-type.component";
import { AddExpenseCategoryComponent } from "src/app/settings/add-expense-category/add-expense-category.component";
import { AddPlaceComponent } from "src/app/settings/add-place/add-place.component";
import { AddUnitComponent } from "src/app/settings/add-unit/add-unit.component";
import { AddSupplierComponent } from "src/app/people/add-supplier/add-supplier.component";
import { CustomerLedgerDetailComponent } from "../popup/customer-ledger-detail/customer-ledger-detail.component";
import { AddTransactionComponent } from "src/app/finance/add-transaction/add-transaction.component";
import { AddExpenseComponent } from "src/app/alflah-feature/add-expense/add-expense.component";
import { PaymentLedgerDetailComponent } from "../popup/payment-ledger-detail/payment-ledger-detail.component";
import { EditPlaceComponent } from "src/app/products/edit-place/edit-place.component";
import { AddPurchaseInvoiceImagesComponent } from "src/app/purchase/add-purchase-invoice-images/add-purchase-invoice-images.component";
import { SalePurchaseDetailComponent } from "../popup/sale-purchase-detail/sale-purchase-detail.component";
import { Expense, MenuIds } from "./columns";
import { SaleViewComponent } from "../popup/sale-view/sale-view.component";
import { TaskViewComponent } from "../popup/task-view/task-view.component";
import { TransactionViewComponent } from "../popup/transaction-view/transaction-view.component";
import { AddStaffComponent } from "src/app/alflah-feature/add-staff/add-staff.component";
import { AddPatientComponent } from "src/app/alflah-feature/add-patient/add-patient.component";
import { ExpenseDetailsComponent } from "src/app/alflah-feature/popup/expense-details/expense-details.component";
import { StockAdjustmentComponent } from "src/app/products/stock-adjustment/stock-adjustment.component";
import { AddInventoryComponent } from "src/app/products/add-inventory/add-inventory.component";
import { PurchaseDetailComponent } from "src/app/purchase/purchase-detail/purchase-detail.component";
import { ProductBarcodeComponent } from "src/app/products/product-barcode/product-barcode.component";
import { SignUpComponent } from "src/app/users/sign-up/sign-up.component";
import { SaleReportDetailsComponent } from "src/app/reporting/sale-report-details/sale-report-details.component";
import { UrduInvoiceViewComponent } from "src/app/sale/urdu-invoice-view/urdu-invoice-view.component";




export const TriggerNames={
    addEmployee:'addEmployee',
    addExpense:'addExpense',
    error:'error',
    success:'success',
    vendorFeedback:'vendorFeedback',
    addSupplier:'addSupplier',
    addCustomer:'addCustomer',
    addProduct:'addProduct',
    selectTech:'selectTech',
    viewPassword:'viewPassword',
    image:'image',
    columns:'columns',
    settings:'settings',
    detail:'detail',
    productDetail:'productDetail',
    stockDetail:'stockDetail',
    customerDetail:'customerDetail',
    addShipping:'addShipping',
    distributorFeedback:'distributorFeedback',
    // cciFeedback:'cciFeedback',
    addTask:'addTask',
    showPrint:'showPrint',
    addAccount:'addAccount',
    addCategory:'addCategory',
    addBank:'addBank',
    addCaseType:'addCaseType',
    addCustomerType:'addCustomerType',
    addExpenseCategory:'addExpenseCategory',
    addPlace:'addPlace',
    addUnit:'addUnit',
    addTransactions:'addTransactions',
    customerLedger:'customerLedger',
    paymentLedger:'paymentLedger',
    stockShift:'stockShift',
    addInvoiceImg:'addInvoiceImg',
    salePurchaseDetail:'salePurchaseDetail',
    viewSale:'viewSale',
    viewSaleReportDetails:'viewSaleReportDetails',
    transactionsview:'transactionsview',
    taskview:'taskview',
    addPatient:'addPatient',
   expenseDetail:'expenseDetail',
   stockAdjust:'stockAdjust',
   addInventory:'addInventory',
   purchaseDetail:'purchaseDetail',
   barcode:'barcode',
   onlineAccount:'onlineAccount',
   editTransaction:'editTransaction',
   urduinvoiceview:'urdu-invoice-view',
}

export const PopupDetails={


    
    [TriggerNames.error]:{
        trigger:TriggerNames.error,
        popup: ErrorMessageComponent,
        inputName: 'message'
    },
    [TriggerNames.success]:{
        trigger:TriggerNames.success,
        popup: SucessMessagesComponent,
        inputName: 'message'
    },
    [TriggerNames.barcode]:{
        trigger:TriggerNames.barcode,
        popup: ProductBarcodeComponent,
        inputName: 'message'
    },
    [TriggerNames.viewPassword]:{
        trigger:TriggerNames.viewPassword,
        popup: ViewPasswordComponent,
        inputName: 'message',
             options:{size:'lg',backdrop: 'static',
            keyboard: false}
    },
    [TriggerNames.image]:{
        trigger:TriggerNames.image,
        popup: ImageViewComponent,
        inputName: 'image',
        options:{size:'lg',backdrop: 'static',
            keyboard: false}
    },
    [TriggerNames.columns]:{
        trigger:TriggerNames.columns,
        popup: TableStylesComponent,
        inputName: 'columns',
        secondInputName: 'tableId',
        options:{size:'lg',backdrop: 'static',
            keyboard: false}
    },
    [TriggerNames.settings]:{
        trigger:TriggerNames.settings,
        popup: TableStylesComponent,
        inputName: 'columns',
        secondInputName: 'menuId',
        options:{size:'lg'}
    },
    [TriggerNames.addProduct]:{
        trigger:TriggerNames.addProduct,
        popup: AddProductComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addCustomer]:{
        trigger:TriggerNames.addCustomer,
        popup: AddCustomerComponent,
        inputName: 'data',
       
        options:{size:'lg'}
    },
    [TriggerNames.detail]:{
        trigger:TriggerNames.detail,
        popup: ComplaintDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'xl' ,backdrop: 'static', keboard: false}
    },
    [TriggerNames.purchaseDetail]:{
        trigger:TriggerNames.purchaseDetail,
        popup: PurchaseDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'xl' }
    },
  
    [TriggerNames.productDetail]:{
        trigger:TriggerNames.productDetail,
        popup: ProductDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.expenseDetail]:{
        trigger:TriggerNames.expenseDetail,
        popup: ExpenseDetailsComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.stockDetail]:{
        trigger:TriggerNames.stockDetail,
        popup: StockDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addInventory]:{
        trigger:TriggerNames.addInventory,
        popup: AddInventoryComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.stockAdjust]:{
        trigger:TriggerNames.stockAdjust,
        popup: StockAdjustmentComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.customerDetail]:{
        trigger:TriggerNames.customerDetail,
        popup: CustomerDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },

    [TriggerNames.addShipping]:{
        trigger:TriggerNames.addShipping,
        popup: AddShippingComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addTask]:{
        trigger:TriggerNames.addTask,
        popup: AddTasksComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.showPrint]:{
        trigger:TriggerNames.showPrint,
        popup: PrintViewComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addAccount]:{
        trigger:TriggerNames.addAccount,
        popup: AddAccountsComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addCategory]:{
        trigger:TriggerNames.addCategory,
        popup: AddCategoryComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },

    [TriggerNames.addBank]:{
        trigger:TriggerNames.addBank,
        popup: AddBankComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },

    [TriggerNames.addCaseType]:{
        trigger:TriggerNames.addCaseType,
        popup: AddCaseTypeComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addCustomerType]:{
        trigger:TriggerNames.addCustomerType,
        popup: AddCustomerTypeComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addExpenseCategory]:{
        trigger:TriggerNames.addExpenseCategory,
        popup: AddExpenseCategoryComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addPlace]:{
        trigger:TriggerNames.addPlace,
        popup: AddPlaceComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },

    [TriggerNames.addUnit]:{
        trigger:TriggerNames.addUnit,
        popup: AddUnitComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addSupplier]:{
        trigger:TriggerNames.addSupplier,
        popup: AddSupplierComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.customerLedger]:{
        trigger:TriggerNames.customerLedger,
        popup: CustomerLedgerDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addTransactions]:{
        trigger:TriggerNames.addTransactions,
        popup: AddTransactionComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.editTransaction]:{
        trigger:TriggerNames.addTransactions,
        popup: AddTransactionComponent,
        inputName: 'message',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addExpense]:{
        trigger:TriggerNames.addExpense,
        popup: AddExpenseComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.paymentLedger]:{
        trigger:TriggerNames.paymentLedger,
        popup: PaymentLedgerDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.stockShift]:{
        trigger:TriggerNames.stockShift,
        popup: EditPlaceComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addInvoiceImg]:{
        trigger:TriggerNames.addInvoiceImg,
        popup: AddPurchaseInvoiceImagesComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.salePurchaseDetail]:{
        trigger:TriggerNames.salePurchaseDetail,
        popup: SalePurchaseDetailComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.viewSale]:{
        trigger:TriggerNames.viewSale,
        popup: SaleViewComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.transactionsview]:{
        trigger:TriggerNames.transactionsview,
        popup: TransactionViewComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.taskview]:{
        trigger:TriggerNames.taskview,
        popup: TaskViewComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addEmployee]:{
        trigger:TriggerNames.addEmployee,
        popup: AddStaffComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.addPatient]:{
        trigger:TriggerNames.addPatient,
        popup: AddPatientComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'lg'}
    },
    [TriggerNames.onlineAccount]:{
        trigger:TriggerNames.onlineAccount,
        popup: SignUpComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'xl'}
    },
        [TriggerNames.viewSaleReportDetails]:{
        trigger:TriggerNames.viewSaleReportDetails,
        popup: SaleReportDetailsComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'xl'}
    },

    
        [TriggerNames.urduinvoiceview]:{
        trigger:TriggerNames.urduinvoiceview,
        popup: UrduInvoiceViewComponent,
        inputName: 'data',
        secondInputName: 'options',
        options:{size:'xl'}
    },


    
    
    
}

