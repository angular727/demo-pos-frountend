import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TabelSettingsService {
  private tabelSettings = {
    showFilter: false, // Default value
    // Other properties here
  };

  private tabelSettingsSubject = new BehaviorSubject(this.tabelSettings);

  getTabelSettings(): Observable<any> {
        // Retrieve the JSON string from local storage
    const storedData = localStorage.getItem('tabelSettings');
    if(storedData) {
    // Parse the JSON string back to an object
    this.tabelSettings = JSON.parse(storedData);

    this.tabelSettingsSubject.next({...this.tabelSettings });
    }else{
      this.resetFilters()
    }
    return this.tabelSettingsSubject.asObservable();
  }

  toggleFilters() {
    this.tabelSettings.showFilter = !this.tabelSettings.showFilter;
    // Convert the object to a JSON string and store it in local storage
    localStorage.setItem('tabelSettings', JSON.stringify(this.tabelSettings));
    this.tabelSettingsSubject.next({ ...this.tabelSettings });
  }

  resetFilters() {
    this.tabelSettings.showFilter = true;
    // Convert the object to a JSON string and store it in local storage
    localStorage.setItem('tabelSettings', JSON.stringify(this.tabelSettings));
    this.tabelSettingsSubject.next({ ...this.tabelSettings });
  }
}
