import { Directive, ElementRef, Input, OnInit, OnDestroy, Output, EventEmitter, NgZone } from '@angular/core';
import { Subject, fromEvent } from 'rxjs';
import { debounceTime, throttleTime, takeUntil } from 'rxjs/operators';

@Directive({
  selector: '[virtualScroll]'
})
export class VirtualScrollDirective implements OnInit, OnDestroy {
  @Input() rowHeight = 48;
  @Input() bufferItems = 10;
  @Input() totalItems: any[] = [];
  @Output() visibleItemsChange = new EventEmitter<{ start: number; end: number }>();
  @Output() virtualScroll = new EventEmitter<void>();

  private destroy$ = new Subject<void>();
  private scroll$ = new Subject<void>();
  private resize$ = new Subject<void>();
  private lastScrollTop = 0;
  private containerHeight = 0;
  private lastEmittedRange: { start: number; end: number } | null = null;

  constructor(
    private el: ElementRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    const element = this.el.nativeElement;
    element.style.overflow = 'auto';

    // Setup scroll handling with RxJS
    this.ngZone.runOutsideAngular(() => {
      fromEvent(element, 'scroll', { passive: true })
        .pipe(
          throttleTime(16), // Limit to ~60fps
          takeUntil(this.destroy$)
        )
        .subscribe(() => this.onScroll());

      // Handle resize with debounce
      this.resize$
        .pipe(
          debounceTime(100),
          takeUntil(this.destroy$)
        )
        .subscribe(() => this.updateVirtualScroll());
    });

    // Initialize ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      this.containerHeight = entries[0].contentRect.height;
      this.resize$.next();
    });
    resizeObserver.observe(element);

    // Initial update with slight delay to ensure proper initialization
    setTimeout(() => {
      this.containerHeight = element.clientHeight;
      this.updateVirtualScroll();
    }, 0);
  }

  private onScroll() {
    const element = this.el.nativeElement;
    const scrollTop = element.scrollTop;
    
    // Check for infinite scroll
    if (scrollTop > this.lastScrollTop) { // Scrolling down
      const scrollHeight = element.scrollHeight;
      const containerHeight = element.offsetHeight;
      
      if (scrollTop + containerHeight >= scrollHeight - (this.rowHeight * this.bufferItems)) {
        this.ngZone.run(() => this.virtualScroll.emit());
      }
    }
    
    this.lastScrollTop = scrollTop;
    this.updateVirtualScroll();
  }

  private updateVirtualScroll() {
    if (!this.totalItems?.length) return;

    const element = this.el.nativeElement;
    const scrollTop = element.scrollTop;

    // Calculate visible range
    const start = Math.max(0, Math.floor(scrollTop / this.rowHeight) - this.bufferItems);
    const visibleItems = Math.ceil(element.clientHeight / this.rowHeight) + (this.bufferItems * 2);
    const end = Math.min(start + visibleItems, this.totalItems.length);

    // Check if range has actually changed
    if (this.hasRangeChanged(start, end)) {
      this.updateSpacers(start, end);
      this.ngZone.run(() => {
        this.visibleItemsChange.emit({ start, end });
        this.lastEmittedRange = { start, end };
      });
    }
  }

  private hasRangeChanged(start: number, end: number): boolean {
    return !this.lastEmittedRange || 
           this.lastEmittedRange.start !== start || 
           this.lastEmittedRange.end !== end;
  }

  private updateSpacers(start: number, end: number) {
    const element = this.el.nativeElement;
    const tableElement = element.querySelector('table');
    
    if (!tableElement) return;

    const topHeight = start * this.rowHeight;
    const bottomHeight = Math.max(0, (this.totalItems.length - end) * this.rowHeight);
    
    let topSpacer = element.querySelector('.virtual-scroll-top-spacer');
    let bottomSpacer = element.querySelector('.virtual-scroll-bottom-spacer');
    
    // Create spacers if they don't exist
    if (!topSpacer) {
      topSpacer = document.createElement('div');
      topSpacer.className = 'virtual-scroll-top-spacer';
      element.insertBefore(topSpacer, tableElement);
    }
    
    if (!bottomSpacer) {
      bottomSpacer = document.createElement('div');
      bottomSpacer.className = 'virtual-scroll-bottom-spacer';
      element.appendChild(bottomSpacer);
    }
    
    // Use transform for better performance
    topSpacer.style.height = `${topHeight}px`;
    bottomSpacer.style.height = `${bottomHeight}px`;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}