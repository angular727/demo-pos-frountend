// table-text.directive.ts
import { Directive, ElementRef, Input, OnInit, OnDestroy } from '@angular/core';

@Directive({
  selector: '[tableTextStyle]'
})
export class TableTextStyleDirective implements OnInit, OnDestroy {
  @Input() textStyle: 'wrap' | 'ellipsis' | 'full' = 'ellipsis';
  @Input() maxWidth?: string;
  @Input() responsive: boolean = true;
  @Input() stickyHeader: boolean = true;
  @Input() autoWidthColumns: number[] = [1]; // Array of column indices that should auto-adjust

  private observer: MutationObserver;

  constructor(private el: ElementRef) {
    this.observer = new MutationObserver(() => {
      this.applyStyle();
    });
  }

  ngOnInit() {
    this.observer.observe(this.el.nativeElement, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      this.applyStyle();
    //   if (this.responsive) {
    //     this.makeResponsive();
    //   }
    //   if (this.stickyHeader) {
    //     this.applyStickyHeader();
    //   }
    //   this.applyColumnStyles();
    });
  }

  ngOnDestroy() {
    this.observer.disconnect();
  }

  private applyStyle() {
    const element = this.el.nativeElement;
    const cellElements = element.querySelectorAll('td, th');
    
    if (!cellElements.length) {
      console.debug('No table cells found yet, waiting for content...');
      return;
    }

    cellElements.forEach((cell: HTMLElement) => {
      // Reset any existing styles
      cell.style.whiteSpace = 'normal';
      cell.style.overflow = 'hidden';
      cell.style.textOverflow = 'ellipsis';
      cell.style.maxWidth = '';
      
      switch (this.textStyle) {
        case 'wrap':
          cell.style.whiteSpace = 'normal';
          cell.style.wordWrap = 'break-word';
          if (this.maxWidth) {
            cell.style.maxWidth = this.maxWidth;
          }
          break;
          
        case 'ellipsis':
          cell.style.whiteSpace = 'nowrap';
          cell.style.overflow = 'hidden';
          cell.style.textOverflow = 'ellipsis';
          if (this.maxWidth) {
            cell.style.maxWidth = this.maxWidth;
          }
          break;
          
        case 'full':
          cell.style.whiteSpace = 'normal';
          cell.style.wordBreak = 'keep-all';
          cell.style.maxWidth = 'none';
          break;
      }
    });

    // Reapply column styles after general styling
    // this.applyColumnStyles();
  }


  private applyColumnStyles() {
    const table = this.el.nativeElement;
    const rows = table.querySelectorAll('tr');

    rows.forEach((row: HTMLElement) => {
      const cells = row.children;
      this.autoWidthColumns.forEach(colIndex => {
        if (cells[colIndex]) {
          const cell = cells[colIndex] as HTMLElement;
          // Reset width constraints for auto-width columns
          cell.style.width = 'auto';
          cell.style.minWidth = 'auto';
          cell.style.maxWidth = 'none';
          cell.style.whiteSpace = 'nowrap';
          cell.style.overflow = 'visible';
        }
      });
    });
  }

  private makeResponsive() {
    const table = this.el.nativeElement;
    const tableWrapper = document.createElement('div');
    
    // Style the wrapper
    tableWrapper.style.maxHeight = '100%';
    tableWrapper.style.width = '100%';
    tableWrapper.style.overflowX = 'auto';
    // tableWrapper.style.position = 'relative';

    // Insert wrapper before table
    table.parentNode.insertBefore(tableWrapper, table);
    // Move table into wrapper
    tableWrapper.appendChild(table);

    // Ensure table layout considers content width
    table.style.width = '100%';
    table.style.tableLayout = 'auto';
  }

  private applyStickyHeader() {
    const table = this.el.nativeElement;
    const headerCells = table.querySelectorAll('thead th');

    headerCells.forEach((cell: HTMLElement) => {
      cell.style.position = 'sticky';
      cell.style.top = '0';
      cell.style.backgroundColor = '#fff';
      cell.style.zIndex = '1';
    });

    const thead = table.querySelector('thead');
    if (thead) {
      thead.style.boxShadow = '0 2px 2px -1px rgba(0, 0, 0, 0.1)';
    }
  }
}