
// In a separate file, e.g., notification.service.ts
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private _toasts: any[] = [];
  toastChanged = new Subject<any[]>();

  show(textOrTpl: string, options: any = {}) {
    this._toasts.push({ textOrTpl, ...options });
    this.toastChanged.next(this._toasts);
  }

  remove(toast: any) {
    this._toasts = this._toasts.filter(t => t !== toast);
    this.toastChanged.next(this._toasts);
  }
}