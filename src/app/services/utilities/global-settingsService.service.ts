// global-settings.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface GlobalSettings {
 
  sidebarColor:string;
  topNavColor: string;
  tableHeaderColor:string;
  buttonColor: string;
}

@Injectable({
  providedIn: 'root'
})
export class GlobalSettingsService {
  private settings: GlobalSettings = {
    sidebarColor: '#343a40',
    tableHeaderColor:'#020024',
    topNavColor: '#7BD7EA',
    buttonColor: '#e97422',
  };

  private settingsSubject: BehaviorSubject<GlobalSettings>;

  constructor() {
    this.loadSettings();
    this.settingsSubject = new BehaviorSubject<GlobalSettings>(this.settings);
  }

  private loadSettings(): void {
    const storedSettings = localStorage.getItem('globalSettings');
    if (storedSettings) {
      this.settings = JSON.parse(storedSettings);
    }
  }

  private saveSettings(): void {
    localStorage.setItem('globalSettings', JSON.stringify(this.settings));
    this.settingsSubject.next(this.settings);
  }

  getSettings(): Observable<GlobalSettings> {
    return this.settingsSubject.asObservable();
  }

 

  updateNavColor(color: string): void {
    this.settings.topNavColor = color;
    this.saveSettings();
  }
  updateAllSettings(settings: any): void {
    this.settings =settings;
    this.saveSettings();
  }
}