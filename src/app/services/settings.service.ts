
  
  interface AllTableSettings {
    [tableId: string]: TableSettings;
  }
  
  // settings.service.ts
  import { Injectable } from '@angular/core';
  import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth/auth.service';

import { GlobalSettings, InitialSettings, TableSettings } from '../shared/constant/usersStyles';
import { ProductColumns } from '../shared/constant/columns';

  @Injectable({
    providedIn: 'root'
  })
  export class SettingsService {
    private tableSettingsMap: Map<string, BehaviorSubject<TableSettings>> = new Map();
    private globalSettings: BehaviorSubject<GlobalSettings>;
    private allTableSettings: BehaviorSubject<AllTableSettings>;
    private localUsername: string;
    private Role: string;
    private defaultGlobalSettings: GlobalSettings ;
  
    constructor(private authService: AuthService) {
      const localUser = localStorage.getItem('JWT');
      this.localUsername = JSON.parse(localUser || '{}').username;
      this.Role= this.authService.getUserRole();
    
      // Initialize global settings
      const storedGlobalSettings = localStorage.getItem(this.getGlobalSettingsKey());
      
      if (storedGlobalSettings) {
        // If global settings exist, use them
        this.globalSettings = new BehaviorSubject<GlobalSettings>(JSON.parse(storedGlobalSettings));
      } else {
        // If no global settings exist, create default ones based on role
        this.initDefaultSettings()
        
 
      }
      this.globalSettings = new BehaviorSubject<GlobalSettings>(
        storedGlobalSettings ? JSON.parse(storedGlobalSettings) : this.defaultGlobalSettings

      );
  
      // Initialize all table settings
      const storedAllTableSettings = localStorage.getItem(this.getAllTableSettingsKey());
      this.allTableSettings = new BehaviorSubject<AllTableSettings>(
        storedAllTableSettings ? this.parseStoredAllTableSettings(JSON.parse(storedAllTableSettings)) : {}
      );
  
   
    }
    initDefaultSettings() {
      // Keep existing global settings initialization
      const initialSettings = InitialSettings[this.Role];
      if(!initialSettings){
        return;
      }
      
      this.defaultGlobalSettings = {
        styling: {
          tableHeaderColor: initialSettings.tableHeaderColor,
          sidebarColor: initialSettings.sidebarColor,
          columnWidth: initialSettings.columnWidth,
          sortOrder: initialSettings.sortOrder,
          buttonColor: initialSettings.buttonColor,
          tableResposive: initialSettings.tableResposive,
          tableFullText: initialSettings.tableFullText,
          tableWrap: initialSettings.tableWrap,
          perPage: initialSettings.perPage
        }
      };
  
      // Save default global settings to localStorage
      localStorage.setItem(
        this.getGlobalSettingsKey(), 
        JSON.stringify(this.defaultGlobalSettings)
      );
  
      // Initialize BehaviorSubject with default settings
      this.globalSettings = new BehaviorSubject<GlobalSettings>(this.defaultGlobalSettings);
  
      // Reset table-specific settings
      const allSettings = this.allTableSettings.value;
      Object.keys(allSettings).forEach(tableId => {
        // Get the appropriate columns based on the table type
        const columns = this.getColumnsForTable(tableId);
        
        // Create default table settings with all columns visible and original order
        const defaultTableSettings: TableSettings = {
          visibleColumns: new Set(columns.map(col => col.field)),
          columnOrder: columns
            .sort((a, b) => a.order - b.order)
            .map(col => col.field)
        };
  
        // Update settings for this specific table
        this.updateTableSettings(tableId, defaultTableSettings);
      });
    }
    private getColumnsForTable(tableId: string): any[] {
      // Return appropriate columns based on table type
      return tableId.includes('excel') ? ProductColumns : [];
    }
    private getDefaultTableSettings(): TableSettings {
        return {
          visibleColumns: new Set(ProductColumns.map(col => col.field))
        };
      }
      getTableSettings(tableId: string): Observable<TableSettings> {
        if (!this.tableSettingsMap.has(tableId)) {
          this.initializeTableSettings(tableId);
        }
        return this.getTableSettingsSubject(tableId).asObservable();
      }
      // Add a method to initialize table settings if they don't exist
  initializeTableSettings(tableId: string): void {
    const allSettings = this.allTableSettings.value;
    
    // Only initialize if settings don't exist for this table
    if (!allSettings[tableId]) {
      const defaultSettings = this.getDefaultTableSettings();
      this.updateTableSettings(tableId, defaultSettings);
    }
  }
 
    // Keys for localStorage
    private getGlobalSettingsKey(): string {
      return `${this.localUsername}_global_settings`;
    }
  
    private getAllTableSettingsKey(): string {
      return `${this.localUsername}_all_table_settings`;
    }
  
    private getTableSettingsKey(tableId: string): string {
      return `${this.localUsername}_table_${tableId}`;
    }
  
    // Global Settings Methods
    getGlobalSettings(): Observable<GlobalSettings> {
      return this.globalSettings.asObservable();
    }
  
    updateGlobalSettings(settings: Partial<GlobalSettings>): void {
      const current = this.globalSettings.value;
      const updated = {
        styling: {
          ...current.styling,
          ...(settings.styling || {})
        }
      };
      
      this.globalSettings.next(updated);
      localStorage.setItem(this.getGlobalSettingsKey(), JSON.stringify(updated));
      
      // Update all tables that use global settings
      this.applyGlobalSettingsToTables(updated);
    }
  
    // Individual Table Settings Methods
    // getTableSettings(tableId: string): Observable<TableSettings> {
    //   if (!this.tableSettingsMap.has(tableId)) {
    //     const allSettings = this.allTableSettings.value;
    //     const tableSettings = allSettings[tableId] || this.getDefaultTableSettings();
    //     this.tableSettingsMap.set(tableId, new BehaviorSubject<TableSettings>(tableSettings));
    //   }
    //   return this.tableSettingsMap.get(tableId)!.asObservable();
    // }
   
  
    updateTableSettings(tableId: string, settings: Partial<TableSettings>): void {
      const current = this.getTableSettingsSubject(tableId).value;
      
      // Handle visibleColumns
      let updatedVisibleColumns = current.visibleColumns;
      if (settings.visibleColumns) {
        updatedVisibleColumns = settings.visibleColumns instanceof Set ? 
          settings.visibleColumns : 
          new Set(settings.visibleColumns);
      }
  
      // Handle columnOrder
      let updatedColumnOrder = settings.columnOrder || current.columnOrder;
    
      const updated = {
        ...current,
        ...settings,
        visibleColumns: updatedVisibleColumns,
        columnOrder: updatedColumnOrder
      };
    
      // Update individual table settings
      this.getTableSettingsSubject(tableId).next(updated);
      
      // Update all table settings collection
      const allSettings = this.allTableSettings.value;
      allSettings[tableId] = updated;
      this.allTableSettings.next(allSettings);
      
      // Save to localStorage
      this.saveAllTableSettings();
    }
      // Add this to your service

    // updateTableSettings(tableId: string, settings: Partial<TableSettings>): void {
    //   const current = this.getTableSettingsSubject(tableId).value;
    //   const updated = this.mergeSettings(current, settings);
    //   console.log("updated ", updated, current)
    //   // Update individual table settings
    //   this.getTableSettingsSubject(tableId).next(updated);
      
    //   // Update all table settings collection
    //   const allSettings = this.allTableSettings.value;
    //   allSettings[tableId] = updated;
    //   this.allTableSettings.next(allSettings);
    //   console.log("all settings  ", allSettings)
    //   // Save to localStorage
    //    this.saveAllTableSettings();
    // }
  
    // All Table Settings Methods
    getAllTableSettings(): Observable<AllTableSettings> {
      return this.allTableSettings.asObservable();
    }
  
    saveAllTableSettingsAtOnce(settings: AllTableSettings): void {
      // Update the BehaviorSubject
      this.allTableSettings.next(settings);
      
      // Update individual table subjects
      Object.entries(settings).forEach(([tableId, tableSettings]) => {
        if (this.tableSettingsMap.has(tableId)) {
          this.tableSettingsMap.get(tableId)!.next(tableSettings);
        } else {
          this.tableSettingsMap.set(tableId, new BehaviorSubject(tableSettings));
        }
      });
      
      // Save to localStorage
      this.saveAllTableSettings();
    }
  
    // Helper Methods
    getTableSettingsSubject(tableId: string): BehaviorSubject<TableSettings> {
        if (!this.tableSettingsMap.has(tableId)) {
          const allSettings = this.allTableSettings.value;
          const tableSettings = allSettings[tableId] || this.getDefaultTableSettings();
          this.tableSettingsMap.set(tableId, new BehaviorSubject<TableSettings>(tableSettings));
        }
        return this.tableSettingsMap.get(tableId)!;
      }
      isColumnVisible(tableId: string, field: string): boolean {
        const settings = this.getTableSettingsSubject(tableId).value;
        return settings.visibleColumns.has(field);
      }
    // private getTableSettingsSubject(tableId: string): BehaviorSubject<TableSettings> {
    //   if (!this.tableSettingsMap.has(tableId)) {
    //     const allSettings = this.allTableSettings.value;
    //     const tableSettings = allSettings[tableId] || this.getDefaultTableSettings();
    //     this.tableSettingsMap.set(tableId, new BehaviorSubject<TableSettings>(tableSettings));
    //   }
    //   return this.tableSettingsMap.get(tableId)!;
    // }
  
    // private getDefaultTableSettings(): TableSettings {
    //   const globalStyle = this.globalSettings.value.styling;
    //   return {
    //     visibleColumns: new Set<string>(),
    //     // styling: {
    //     //   columnWidth: '100px',
    //     //   tableHeaderColor: globalStyle.tableHeaderColor,
    //     //   tableBodyColor: globalStyle.tableBodyColor,
    //     //   sortOrder: 'desc'

    //     // }
    //   };
    // }
  
    private mergeSettings(current: TableSettings, updates: Partial<TableSettings>): TableSettings {
      return {
        ...current,
        ...updates,
        // styling: {
        //   ...current.styling,
        //   ...(updates.styling || {})
        // },
        // pagination: {
        //   ...current.pagination,
        //   ...(updates.pagination || {})
        // },
        // sorting: {
        //   ...current.sorting,
        //   ...(updates.sorting || {})
        // }
      };
    }
  
    private parseStoredAllTableSettings(stored: any): AllTableSettings {
      const parsed: AllTableSettings = {};
      Object.entries(stored).forEach(([tableId, settings]: [string, any]) => {
        parsed[tableId] = {
          ...settings,
          visibleColumns: new Set(settings.visibleColumns)
        };
      });
      return parsed;
    }
  
    private saveAllTableSettings(): void {
      const settingsForStorage = this.prepareSettingsForStorage(this.allTableSettings.value);
      localStorage.setItem(this.getAllTableSettingsKey(), JSON.stringify(settingsForStorage));
    }
  
    private prepareSettingsForStorage(settings: AllTableSettings): any {
      const prepared: any = {};
      Object.entries(settings).forEach(([tableId, tableSettings]) => {
        prepared[tableId] = {
          ...tableSettings,
          visibleColumns: Array.from(tableSettings.visibleColumns)
        };
      });
      return prepared;
    }
  
    private applyGlobalSettingsToTables(globalSettings: GlobalSettings): void {
      const allSettings = this.allTableSettings.value;
      Object.keys(allSettings).forEach(tableId => {
        const current = allSettings[tableId];
        const updated = {
          ...current,
        //   styling: {
        //     ...current.styling,
        //     tableHeaderColor: globalSettings.styling.tableHeaderColor,
        //     tableBodyColor: globalSettings.styling.tableBodyColor
        //   }
        };
        this.updateTableSettings(tableId, updated);
      });
    }
  }