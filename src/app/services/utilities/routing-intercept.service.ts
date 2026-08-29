import { Injectable } from '@angular/core';
import { Router, Event, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';

import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { LoadingService } from './lazzy-loading.service';

@Injectable()
export class LoadingInterceptor {
  constructor(private router: Router, private loadingService: LoadingService) { }

  intercept(): Observable<Event> {
    return this.router.events.pipe(
      filter(event => event instanceof NavigationStart || event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError)
    );
  }

  setup() {
    this.intercept().subscribe((event: Event) => {
      if (event instanceof NavigationStart) {
        this.loadingService.show();
        this.loadingService.setProgress(30); // Set progress to 20 initially
      } else {
        this.loadingService.hide();
      }
    });

    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationStart) {
        // Progress set to 50 after a slight delay
        setTimeout(() => {
          this.loadingService.setProgress(70);
        }, 500); // Adjust delay as needed for smoother animation
      } else if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError) {
        
        // After another delay, complete the loading progress to 100%
        setTimeout(() => {
          this.loadingService.setProgress(100);
        }, 1500); // Adjust delay as needed for smoother animation
      }
    });
  }
}
