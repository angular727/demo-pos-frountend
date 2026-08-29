// In a separate file, e.g., clipboard.service.ts
import { Injectable } from '@angular/core';
import { NotificationService } from './notification.service';



@Injectable({
  providedIn: 'root'
})
export class ClipboardService {
  constructor(private notificationService: NotificationService) {}

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(
      () => {
        console.log('Copying to clipboard was successful!');
        this.notificationService.show('Copied to clipboard', { classname: 'bg-success text-light', delay: 3000 });
      },
      (err) => {
        console.error('Could not copy text: ', err);
        this.notificationService.show('Failed to copy', { classname: 'bg-danger text-light', delay: 3000 });
      }
    );
  }
}