// column-visibility.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
interface TableSettings {
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  pageSize?: number;
  // Add any other settings you need
}
interface UserSettings {      
  sideBarColor: string,    
  topNavColor: string, 
  buttonColor: string  ,
  tableHeaderColor: string,
  tableBodyColor: string ,
  [key: string]: string | any[];    
}
@Injectable({
  providedIn: 'root'
})

export class ColumnVisibilityService {
  private visibilityMap: Map<string, BehaviorSubject<Set<string>>> = new Map();
  private settingsMap: Map<string, BehaviorSubject<TableSettings>> = new Map();
  localUsername:any
  constructor(private authService: AuthService) {
        
    const localUser = localStorage.getItem('JWT');
    const UserRole:string = authService.getUserRole();
    this.localUsername = JSON.parse(localUser).username;
  }

  // Existing methods
  private getSubject(tableId: string): BehaviorSubject<Set<string>> {
    if (!this.visibilityMap.has(tableId)) {
      const storedVisibility = localStorage.getItem(`${this.localUsername}_${tableId}`);
      const initialVisibility: any = storedVisibility ? new Set(JSON.parse(storedVisibility)) : new Set<string>();
      this.visibilityMap.set(tableId, new BehaviorSubject<Set<string>>(initialVisibility));
    }
    return this.visibilityMap.get(tableId)!;
  }

  getVisibility(tableId: string): Observable<Set<string>> {
    return this.getSubject(tableId).asObservable();
  }

  setInitialVisibility(tableId: string, columns: Array<{field: string}>): void {
    const subject = this.getSubject(tableId);
    if (subject.value.size === 0) {
      const initialVisibility = new Set(columns.map(col => col.field));
      subject.next(initialVisibility);
      this.saveVisibility(tableId, initialVisibility);
    }
  }

  toggleColumnVisibility(tableId: string, field: string): void {
    const subject = this.getSubject(tableId);
    const currentVisibility = new Set(subject.value);
    if (currentVisibility.has(field)) {
      currentVisibility.delete(field);
    } else {
      currentVisibility.add(field);
    }
    console.log("currentVisibility ", currentVisibility)
    subject.next(currentVisibility);
    // this.saveVisibility(tableId, currentVisibility);
  }

  private saveVisibility(tableId: string, visibility: Set<string>): void {
    localStorage.setItem(`${this.localUsername}_${tableId}`, JSON.stringify(Array.from(visibility)));
  }

  // New methods for additional settings
  private getSettingsSubject(tableId: string): BehaviorSubject<TableSettings> {
    if (!this.settingsMap.has(tableId)) {
      const storedSettings = localStorage.getItem(`tableSettings_${tableId}`);
      const initialSettings: TableSettings = storedSettings ? JSON.parse(storedSettings) : {};
      this.settingsMap.set(tableId, new BehaviorSubject<TableSettings>(initialSettings));
    }
    return this.settingsMap.get(tableId)!;
  }

  getTableSettings(tableId: string): Observable<TableSettings> {
    return this.getSettingsSubject(tableId).asObservable();
  }

  updateTableSettings(tableId: string, newSettings: Partial<TableSettings>): void {
    const subject = this.getSettingsSubject(tableId);
    const currentSettings = { ...subject.value, ...newSettings };
    subject.next(currentSettings);
    this.saveTableSettings(tableId, currentSettings);
  }

  private saveTableSettings(tableId: string, settings: TableSettings): void {
    localStorage.setItem(`tableSettings_${tableId}`, JSON.stringify(settings));
  }

  
  
}