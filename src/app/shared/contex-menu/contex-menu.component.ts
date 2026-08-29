import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-contex-menu',
  templateUrl: './contex-menu.component.html',
  styleUrls: ['./contex-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContexMenuComponent implements OnInit {
  @Input() menuItems: any[] = [];
  @Input() position: { x: number, y: number } = { x: 0, y: 0 };
  @Output() closed = new EventEmitter<void>();

  constructor(private cdr: ChangeDetectorRef, private el: ElementRef) {}
ngOnInit(): void {
  
}
  ngAfterViewInit() {

    this.cdr.detectChanges();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!(event.target as HTMLElement).closest('.context-menu')) {
      this.closeMenu();
    }
  }

  closeMenu(): void {
    this.closed.emit();
  }

  onItemClick(item: any): void {
    console.log('Menu item clicked:', item);
    if (item.action) {
      item.action();
    }
    this.closeMenu();
  }
}

