import { Directive, ElementRef, Input, Renderer2, OnInit, OnDestroy } from '@angular/core';
import { SettingsService } from 'src/app/services/settings.service';
import { GlobalSettings } from '../constant/usersStyles';

@Directive({
  selector: '[sidebarColor]'
})
export class sidebarColorDirective implements OnInit, OnDestroy {
  @Input() sidebarHeader: string;
 
  sidebarColor: any;
  localUsername: any;
  globalSettings: GlobalSettings;
  subscription: any;
  private listeners: (() => void)[] = [];

  constructor(
    private el: ElementRef, 
    private renderer: Renderer2,
    private settingsService: SettingsService
  ) {
    const localUser = localStorage.getItem('JWT');
    this.localUsername = JSON.parse(localUser).username;
    this.subscription = this.settingsService.getGlobalSettings().subscribe(settings => {
      if (settings?.styling) {
        this.globalSettings = settings;
        this.sidebarColor = this.globalSettings.styling.sidebarColor;
        this.changesidebarColor();
      }
    });
  }

  ngOnInit() {
    this.changesidebarColor();
    
  }

  // Your existing makeDarker function remains the same
  makeDarker = (hexColor: string, darknessLevel: number = 0.1) => {
    // Remove the hash if present
    const hex = hexColor.replace('#', '');
    
    // Convert hex to RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Darken each component
    const darkenComponent = (component: number) => {
        return Math.max(0, Math.round(component * (1 - darknessLevel)));
    };
    
    const newR = darkenComponent(r);
    const newG = darkenComponent(g);
    const newB = darkenComponent(b);
    
    // Convert back to hex
    const toHex = (n: number) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    
    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}

  changesidebarColor() {
    const color = this.sidebarColor;
    const slightlyDarker = this.makeDarker(color, 0.2);
    const moderatelyDarker = this.makeDarker(color, 0.3);
    const activeColor = this.makeDarker(color, 0.4); // Darker color for active state

    if (this.sidebarHeader === 'header') {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', slightlyDarker);
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', this.sidebarColor);
    }

    // Add hover and active styles for nav items
    if (this.sidebarHeader === 'navItem') {
      // Set transition for smooth color changes
      this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.3s ease');

      // Hover listener
      this.listeners.push(
        this.renderer.listen(this.el.nativeElement, 'mouseover', () => {
          if (!this.el.nativeElement.classList.contains('active')) {
            this.renderer.setStyle(this.el.nativeElement, 'background-color', moderatelyDarker);
          }
        })
      );

      // Mouse out listener
      this.listeners.push(
        this.renderer.listen(this.el.nativeElement, 'mouseout', () => {
          if (!this.el.nativeElement.classList.contains('active')) {
            this.renderer.setStyle(this.el.nativeElement, 'background-color', color);
          }
        })
      );

      // Observer for active class changes
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
            const isActive = this.el.nativeElement.classList.contains('active');
            this.renderer.setStyle(
              this.el.nativeElement,
              'background-color',
              isActive ? activeColor : color
            );
          }
        });
      });

      // Start observing
      observer.observe(this.el.nativeElement, {
        attributes: true,
        attributeFilter: ['class']
      });

      // Store observer cleanup function
      this.listeners.push(() => observer.disconnect());
    }

    // Add cursor pointer
    this.renderer.setStyle(this.el.nativeElement, 'cursor', 'pointer');
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    // Clean up all event listeners
    this.listeners.forEach(unlisten => unlisten());
  }
}