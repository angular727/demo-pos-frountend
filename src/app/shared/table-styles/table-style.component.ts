import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingsService } from 'src/app/services/settings.service';
import { ColumnVisibilityService } from 'src/app/services/utilities/columns-visibility.service';
import { GlobalSettingsService } from 'src/app/services/utilities/global-settingsService.service';

import { AuthService } from 'src/app/services/auth/auth.service';
import { InitialSettings } from '../constant/usersStyles';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MenuIdsResolved } from 'src/app/services/utilities/utility.service';
interface ColumnDef {
  field: string;
  header: string;
  visible: boolean;
  order: number;
}
@Component({
  selector: 'app-column-visibility',
  templateUrl: './table-style.component.html',
  styleUrls: ['./table-style.component.scss']
})
export class TableStylesComponent implements OnInit {
  @Input() columns: Array<{header: string, field: string, type: string, order: number, visible: boolean}> = [];
  @Input() menuId: string = '';
  @Output() visibilityChanged = new EventEmitter<string[]>();
  tableSettigns:any ={}
  tabelForm:any;
  resolveMenu:any
   visibleColumns: Array<{header: string, field: string, type: string}> = [];
   sortedColumns: ColumnDef[] = [];
constructor(private columnVisibilityService: ColumnVisibilityService, private ngbActiveModal: NgbActiveModal,
   private globalSettingsService:GlobalSettingsService, private settingsService:SettingsService, private authService: AuthService){
  
}

  ngOnInit() {
    console.log("this.menuId ",this.menuId)
    this.resolveMenu = MenuIdsResolved[this.menuId].text
    const Role = this.authService.getUserRole()
   
    this.tabelForm = new FormGroup({
      // tabelWidth: new FormControl('responsive'), // Set initial value if needed
      sidebarColor: new FormControl(''),
      tableHeaderColor: new FormControl(''),
      tableResposive: new FormControl(''),
      tableFullText: new FormControl(''),
      tableWrap: new FormControl(''),
      perPage: new FormControl('30'),
      // tableBodyColor: new FormControl(''),
      // topNavColor: new FormControl('#e97451'),
       buttonColor: new FormControl(''),
       
      columnWidth: new FormControl(''),
      sortOrder: new FormControl(''),

    });
    this.settingsService.getGlobalSettings().subscribe(settings => {
      if(settings.styling){
        this.tableSettigns = settings.styling
          this.tabelForm.patchValue(this.tableSettigns );
        }
      
    });
    // Get settings for a specific table
    this.initializeColumns();

  
   
  }

  private initializeColumns() {
    if (this.menuId) {
      const settings = this.settingsService.getTableSettingsSubject(this.menuId).value;
      const visibleColumns = settings.visibleColumns;
      const columnOrder = settings.columnOrder || [];

      // Initialize sortedColumns with visibility and order
      this.sortedColumns = this.columns.map(col => ({
        ...col,
        visible: visibleColumns.has(col.field),
        order: columnOrder.indexOf(col.field) !== -1 ? 
               columnOrder.indexOf(col.field) : 
               col.order
      }));

      this.sortColumns();
    }
  }
  private sortColumns() {
    this.sortedColumns.sort((a, b) => {
      // Put visible columns first
      if (a.visible !== b.visible) {
        return a.visible ? -1 : 1;
      }
      // Then sort by order
      return a.order - b.order;
    });
  }
  
  onSubmit(){
      this.settingsService.updateGlobalSettings({
        styling: this.tabelForm.value
      });
      console.log( "this.tabelForm.value.topNavColor ", this.tabelForm.value )

  }
  resetColors(){
    
 
      if (!this.menuId) return;
       // This will trigger the service to reset both global and table-specific settings
  this.settingsService.initDefaultSettings();
      // Reset to default settings
      // const defaultVisibleColumns = new Set(this.columns.map(col => col.field));
      // const defaultColumnOrder = this.columns
      //   .sort((a, b) => a.order - b.order)
      //   .map(col => col.field);
  
      // // Update settings with defaults
      // this.settingsService.updateTableSettings(this.menuId, {
      //   visibleColumns: defaultVisibleColumns,
      //   columnOrder: defaultColumnOrder
      // });
  
      // Reinitialize the component's columns
      this.initializeColumns();
    
  }
  isColumnVisible(field: string): boolean {
    return this.visibleColumns.some(col => col.field === field);
  }
  drop(event: CdkDragDrop<string[]>) {
    if (!this.menuId) return;

    // Only update if the column was actually moved
    if (event.previousIndex !== event.currentIndex) {
      moveItemInArray(this.sortedColumns, event.previousIndex, event.currentIndex);
      
      // Get only visible columns in their new order
      const newColumnOrder = this.sortedColumns
        .filter(col => col.visible)
        .map(col => col.field);
console.log("newColumnOrder", newColumnOrder)
      // Update settings with new order
      this.settingsService.updateTableSettings(this.menuId, {
        columnOrder: newColumnOrder
      });
    }
  }
//   toggleColumn(field: any) {
// console.log("field ", field)
//     if(this.menuId=='')return
// // Update settings for a specific table
//       this.settingsService.updateTableSettings(MenuIds.complaintHistory, {
//         visibleColumns: field,
        
//       });
//       // this.columnVisibilityService.toggleColumnVisibility(this.menuId, field);
//   }
toggleColumn(column: ColumnDef) {
  if (!this.menuId) return;

  const settings = this.settingsService.getTableSettingsSubject(this.menuId).value;
  const visibleColumns = new Set(settings.visibleColumns);

  if (column.visible) {
    visibleColumns.add(column.field);
  } else {
    visibleColumns.delete(column.field);
  }

  // Update settings with new visibility
  this.settingsService.updateTableSettings(this.menuId, {
    visibleColumns: visibleColumns
  });
}
  onTableSettingChange(settings?: any) {
    if(!settings){
      settings = {...this.tabelForm.value}
     
      console.log("settings ", settings)
    }
      this.columnVisibilityService.updateTableSettings(this.menuId, settings);
    
  
  }

  closeModal(){
    this.ngbActiveModal.dismiss('Cross Click')
  }



}
