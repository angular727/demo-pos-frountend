// selected-row.directive.ts
import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({
  selector: '[appSelectedRow]'
})
export class SelectedRowDirective {
  private selected = false;

  @HostBinding('class.selected') get isSelected() {
    return this.selected;
  }

  @HostListener('dblclick') toggleSelected() {
    this.selected = !this.selected;
  }
}
