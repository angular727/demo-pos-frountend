import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShareDataService {
  private statusSource = new BehaviorSubject<any>(null);
  currentStatus$ = this.statusSource.asObservable();

  updateStatus(status: any) {
    this.statusSource.next(status);
  }
}