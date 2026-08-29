import { Directive, ElementRef, EventEmitter, HostListener, Input, Output, Renderer2, NgZone } from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { filter, takeUntil, throttleTime } from 'rxjs/operators';
import { ContextMenuService } from 'src/app/services/utilities/contextMenu.service';
import { AddEditPopupService } from 'src/app/services/utilities/add-edit-popup.service';

@Directive({
  selector: '[appContextMenu]'
})
export class ContextMenuDirective {
  @Input() appContextMenu: any;
  @Input() menuData: any;
  @Input() tableId: any;
  @Input() selectionData: any;
  @Input() visibleColumns: any;
  @Output() contextMenuOpen = new EventEmitter<any>();
  @Output() contextMenuClose = new EventEmitter<void>();

  private destroy$ = new Subject<void>();
  private isMenuOpen = false;
  private menuElement: HTMLElement | null = null;

  constructor(
    private contextMenuService: ContextMenuService,
    private el: ElementRef,
    private renderer: Renderer2,
    private addEditPopupService: AddEditPopupService,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    this.ngZone.runOutsideAngular(() => {
      // Handle scroll events
      fromEvent(window, 'scroll', { capture: true })
        .pipe(
          takeUntil(this.destroy$),
          throttleTime(100)
        )
        .subscribe(() => {
          if (this.isMenuOpen) {
            this.ngZone.run(() => this.closeMenu());
          }
        });

      // Handle clicks outside
      fromEvent(document, 'click')
        .pipe(
          takeUntil(this.destroy$),
          filter((event: Event) => {
            // Get the current menu element
            this.menuElement = document.querySelector('.context-menu');
            
            // Only process if menu is open and click is outside both the target element and menu
            return this.isMenuOpen && 
                   !this.el.nativeElement.contains(event.target) && 
                   (!this.menuElement || !this.menuElement.contains(event.target as Node));
          })
        )
        .subscribe(() => {
          this.ngZone.run(() => this.closeMenu());
        });
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    // Always process menu items and open the menu
    this.appContextMenu = this.addEditPopupService.contextMenuProcess(this.tableId);
    this.highlightRow();
    
    this.ngZone.run(() => {
      // Close existing menu if open
      if (this.isMenuOpen) {
        this.contextMenuService.closeContextMenu();
      }
      
      // Set flag and open new menu
      this.isMenuOpen = true;
      this.contextMenuOpen.emit(this.menuData);
      this.contextMenuService.openContextMenu(
        event, 
        this.appContextMenu, 
        this.menuData,
        this.selectionData
      );
    });
  }

  private closeMenu(): void {
    if (this.isMenuOpen) {
      this.isMenuOpen = false;
      this.contextMenuService.closeContextMenu();
      this.removeHighlight();
      this.contextMenuClose.emit();
    }
  }

  private highlightRow(): void {
    this.renderer.addClass(this.el.nativeElement, 'highlighted');
  }

  private removeHighlight(): void {
    this.renderer.removeClass(this.el.nativeElement, 'highlighted');
  }
}
