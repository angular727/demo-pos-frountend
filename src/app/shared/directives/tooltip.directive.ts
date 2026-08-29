// truncate-tooltip.directive.ts
import { Directive, ElementRef, Input, AfterViewInit, HostListener } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Directive({
  selector: '[appTruncateTooltip]'
})
export class TruncateTooltipDirective implements AfterViewInit {
  @Input() tooltipText: string = '';

  constructor(
    private element: ElementRef,
    private tooltip: NgbTooltip
  ) {}

  ngAfterViewInit() {
    // Set default tooltip configuration
    this.tooltip.placement = 'top';
    this.tooltip.container = 'body';
    
    // Initial check
    setTimeout(() => {
      this.checkOverflow();
    });
  }

  private checkOverflow(): void {
    if (!this.element?.nativeElement) return;
    
    const element = this.element.nativeElement;
    const isOverflowing = element.offsetWidth < element.scrollWidth;

    if (isOverflowing) {
      this.tooltip.ngbTooltip = this.tooltipText;
    } else {
      this.tooltip.ngbTooltip = '';
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkOverflow();
  }
}