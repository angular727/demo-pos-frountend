// virtual-scroll.directive.ts
import { Directive, ElementRef, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';

@Directive({
  selector: '[appVirtualScroll]'
})
export class VirtualScrollNewDirective implements OnInit, OnDestroy {
  @Input() itemHeight = 50; // Default row height
  @Input() bufferItems = 5; // Buffer items above and below
  @Input() items: any[] = [];
  @Output() visibleItemsChange = new EventEmitter<{
    items: any[];
    topPadding: number;
    bottomPadding: number;
  }>();

  private scrollHandler: () => void;
  private resizeHandler: () => void;
  private container: HTMLElement;

  constructor(private el: ElementRef) {
    this.container = el.nativeElement;
    this.scrollHandler = this.updateVisibleItems.bind(this);
    this.resizeHandler = this.updateVisibleItems.bind(this);
  }

  ngOnInit() {
    this.container.style.overflow = 'auto';
    this.container.addEventListener('scroll', this.scrollHandler, { passive: true });
    window.addEventListener('resize', this.resizeHandler, { passive: true });
    this.updateVisibleItems();
  }

  ngOnDestroy() {
    this.container.removeEventListener('scroll', this.scrollHandler);
    window.removeEventListener('resize', this.resizeHandler);
  }

  private updateVisibleItems() {
    const containerHeight = this.container.clientHeight;
    const scrollTop = this.container.scrollTop;

    // Calculate visible range
    let start = Math.floor(scrollTop / this.itemHeight) - this.bufferItems;
    let end = Math.ceil((scrollTop + containerHeight) / this.itemHeight) + this.bufferItems;

    // Clamp values
    start = Math.max(0, start);
    end = Math.min(this.items.length, end);

    // Calculate padding
    const topPadding = start * this.itemHeight;
    const bottomPadding = (this.items.length - end) * this.itemHeight;

    // Get visible items
    const visibleItems = this.items.slice(start, end);

    this.visibleItemsChange.emit({
      items: visibleItems,
      topPadding,
      bottomPadding
    });
  }
}