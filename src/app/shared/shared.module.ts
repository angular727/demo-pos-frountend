import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ComplaintNotFoundComponent } from './complaint-not-found/complaint-not-found.component';
import { TableFilterComponent } from './table-filter/table-filter.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { LoaderComponent } from './loader/loader.component';
import { LoaderDirective } from './directives/loader.directive';

import { NgbDatepickerModule, NgbModule, NgbNavModule, NgbTooltipModule,   } from '@ng-bootstrap/ng-bootstrap';
import { ErrorMessageComponent } from './popup/error-message/error-message.component';

import { ImageViewComponent } from './popup/image-view/image-view.component';

import { SucessMessagesComponent } from './popup/sucess-messages/sucess-messages.component';
import { ViewPasswordComponent } from './popup/view-password/view-password.component';
import { TabelSettingsComponent } from './tabel-settings/tabel-settings.component';

import { SettingsIconComponent } from './settings-icon/settings-icon.component';

import { BackgroundcolorDirective } from './directives/backgroundcolor.directive';

import { ScrollColorDirective } from './directives/scroll-color.directive';

import { sidebarColorDirective } from './directives/sidebar.directive';
import { ButtonComponent } from './button/button.component';
import { TabelButtonComponent } from './tabel-button/tabel-button.component';


import { SearchPipe } from './pipes/search.pipe';

import { LazzyLoaderComponent } from './lazzy-loader/lazzy-loader.component';
import { TopNaveBarDirective } from './directives/topNaveBar.directive';
import { UploadImageComponent } from './upload-image/upload-image.component';
import { SelectedRowDirective } from './directives/selectedRow.directive';
import { ReturnWarningComponent } from './popup/return-warning/return-warning.component';

import { DragDropModule } from '@angular/cdk/drag-drop';
import { DynamicSearchComponent } from './dynamic-search/dynamic-search.component';
import { CopyTextDirective } from './directives/copyText.directive';
import { ButtonDirective } from './directives/button.directive copy';
import { ImageCropperModule } from 'ngx-image-cropper';

import { MainLoaderComponent } from './main-loader/main-loader.component';
import { DataNotFoundComponent } from './data-not-found/data-not-found.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ContexMenuComponent } from './contex-menu/contex-menu.component';
import { GenericTableComponent } from './generic-table/generic-table.component';
import { ContextMenuDirective } from './directives/contex-menu.directive';
import { TableStylesComponent } from './table-styles/table-style.component';
import { CommonDatePickerComponent } from './common-date-picker/common-date-picker.component';
import { VirtualScrollDirective } from './directives/virtualScrolling.directive';
import { tableStyleDirective } from './directives/table-style.directive';
import { TableTextStyleDirective } from './directives/table-styles.directive';
import { TruncateTooltipDirective } from './directives/tooltip.directive';
import { ComplaintDetailComponent } from './popup/complaint-detail/complaint-detail.component';

import { VisiblecolumnPipe } from './pipes/visiblecolumn.pipe';
import { LazzyImageComponent } from './lazzy-image/lazzy-image.component';

import { CardFieldComponent } from './card-field/card-field.component';
import { CardSectionComponent } from './card-section/card-section.component';
import { CardFooterComponent } from './card-footer/card-footer.component';
import { AdvanceFiltersComponent } from './advance-filters/advance-filters.component';
import { CustomerDetailComponent } from './popup/customer-detail/customer-detail.component';
import { ProductDetailComponent } from './popup/product-detail/product-detail.component';
import { StockDetailComponent } from './popup/stock-detail/stock-detail.component';
import { SearchComponent } from './search/search.component';
import { CrossSignComponent } from './cross-sign/cross-sign.component';
import { CustomerLedgerDetailComponent } from './popup/customer-ledger-detail/customer-ledger-detail.component';
import { PaymentLedgerDetailComponent } from './popup/payment-ledger-detail/payment-ledger-detail.component';
import { SalePurchaseDetailComponent } from './popup/sale-purchase-detail/sale-purchase-detail.component';
import { SaleViewComponent } from './popup/sale-view/sale-view.component';
import { TaskViewComponent } from './popup/task-view/task-view.component';
import { TransactionViewComponent } from './popup/transaction-view/transaction-view.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BarcodePrintComponent } from './barcode-print/barcode-print.component';
import { NgxBarcodeModule } from 'ngx-barcode';
import { TranslatePipe } from './pipe/roman-urdu.pipe';

@NgModule({
  declarations: [
   
    ComplaintNotFoundComponent,
    TableFilterComponent,
    LoaderComponent,
    LoaderDirective,
    DynamicSearchComponent,
    ErrorMessageComponent,
  
    ImageViewComponent,
    
    
    SucessMessagesComponent,
    ViewPasswordComponent,
    TabelSettingsComponent,
    BackgroundcolorDirective,
   
    SettingsIconComponent,
  TranslatePipe,
    ScrollColorDirective,
   
    sidebarColorDirective,
    ButtonComponent,
    TabelButtonComponent,
 
    SearchPipe,
    TopNaveBarDirective,
    LazzyLoaderComponent,
    UploadImageComponent,
    SelectedRowDirective,
    ReturnWarningComponent,
    
    ContextMenuDirective,
    ButtonDirective,
 
    MainLoaderComponent,
    DataNotFoundComponent,
    ContexMenuComponent,
    GenericTableComponent,
    TableStylesComponent,
    CommonDatePickerComponent,
    VirtualScrollDirective,
    tableStyleDirective,
    TableTextStyleDirective,
    TruncateTooltipDirective,
    ComplaintDetailComponent,
    
    VisiblecolumnPipe,
    LazzyImageComponent,

    
    CardFieldComponent,
    CardSectionComponent,
    CardFooterComponent,
    AdvanceFiltersComponent,
    CustomerDetailComponent,
    ProductDetailComponent,
    StockDetailComponent,
    SearchComponent,
    CrossSignComponent,
    CustomerLedgerDetailComponent,
    PaymentLedgerDetailComponent,
    SalePurchaseDetailComponent,
    SaleViewComponent,
    TaskViewComponent,
    TransactionViewComponent,
    BarcodePrintComponent

  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbNavModule,
    NgSelectModule,
    NgbModule,
    DragDropModule,
    ImageCropperModule,
    ScrollingModule,
    NgbTooltipModule,
    NgbDatepickerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
  NgxBarcodeModule  ],
  exports:[
    
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbNavModule,
    NgSelectModule,
    TableFilterComponent,
    ComplaintNotFoundComponent,
    LoaderComponent,
    DynamicSearchComponent,
    BackgroundcolorDirective,
    SettingsIconComponent,
    CrossSignComponent,
    //pipes
    ButtonDirective,
    SearchPipe,
    ScrollColorDirective,
    sidebarColorDirective,
    ButtonComponent,
    TabelButtonComponent,
    TopNaveBarDirective,
    LazzyLoaderComponent,
    UploadImageComponent,
    SelectedRowDirective,
    NgbModule,
    ContextMenuDirective,
    MainLoaderComponent,
    DataNotFoundComponent,
    ContexMenuComponent,
    GenericTableComponent,
    TableStylesComponent,
    CommonDatePickerComponent,
    VirtualScrollDirective,
    tableStyleDirective,
    TableTextStyleDirective,
    TruncateTooltipDirective,
    LazzyImageComponent,
    NgbDatepickerModule,
    SearchComponent,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
    BarcodePrintComponent
  
  ],
  providers: [
    MatDatepickerModule  // Sometimes needed to be provided explicitly
  ]
})
export class SharedModule { }
