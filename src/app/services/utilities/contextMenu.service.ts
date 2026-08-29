import { Injectable, Type, Renderer2, RendererFactory2 } from '@angular/core';
import { ContexMenuComponent } from 'src/app/shared/contex-menu/contex-menu.component';
import { AddEditPopupService } from './add-edit-popup.service';


@Injectable({
  providedIn: 'root'
})
export class ContextMenuService {
    private renderer: Renderer2;
  private menuElement: HTMLElement | null = null;

  constructor(rendererFactory: RendererFactory2, private addEditPopupService:AddEditPopupService) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  openContextMenu(event: MouseEvent, menuItems: any[], data: any, selectionData?: any): void {
    this.closeContextMenu();

    this.menuElement = this.renderer.createElement('div');
    this.renderer.setStyle(this.menuElement, 'position', 'fixed');
    this.renderer.setStyle(this.menuElement, 'z-index', '10000');
    this.renderer.setStyle(this.menuElement, 'background', 'white');
    this.renderer.setStyle(this.menuElement, 'border', '1px solid #ccc');
    this.renderer.setStyle(this.menuElement, 'box-shadow', '2px 2px 5px rgba(0,0,0,0.1)');
    this.renderer.setStyle(this.menuElement, 'padding', '5px 0');
    this.renderer.setStyle(this.menuElement, 'min-width', '150px');
    this.renderer.setStyle(this.menuElement, 'left', `${event.clientX}px`);
    this.renderer.setStyle(this.menuElement, 'top', `${event.clientY}px`);

    const ul = this.renderer.createElement('ul');
    this.renderer.setStyle(ul, 'list-style-type', 'none');
    this.renderer.setStyle(ul, 'padding', '0');
    this.renderer.setStyle(ul, 'margin', '0');
console.log("new context ", menuItems, 'event ', event)
    menuItems.forEach(contextMenuDetail => {
      const li = this.renderer.createElement('li');
      this.renderer.setStyle(li, 'padding', '8px 12px');
      this.renderer.setStyle(li, 'cursor', 'pointer');
      
      this.renderer.listen(li, 'mouseover', () => this.renderer.setStyle(li, 'background-color', '#f0f0f0'));
      this.renderer.listen(li, 'mouseout', () => this.renderer.setStyle(li, 'background-color', 'transparent'));
      this.renderer.listen(li, 'click', () => {
        if (contextMenuDetail) {
          
          this.addEditPopupService.getAndCallAction(contextMenuDetail,data,selectionData)
          // contextMenuDetail.action(data);
        }
        this.closeContextMenu();
      });
      console.log("selectionData inside contectService",selectionData.size)
      const text = this.renderer.createText(contextMenuDetail.label +  (selectionData?.size>0 ? ' [' + selectionData?.size  +']'  : ''));
      this.renderer.appendChild(li, text);
      this.renderer.appendChild(ul, li);
    });

    this.renderer.appendChild(this.menuElement, ul);
    this.renderer.appendChild(document.body, this.menuElement);

    this.renderer.listen('document', 'click', (event: Event) => {
      if (!this.menuElement?.contains(event.target as Node)) {
        this.closeContextMenu();
      }
    });
  }

  closeContextMenu(): void {
    if (this.menuElement && document.body.contains(this.menuElement)) {
      this.renderer.removeChild(document.body, this.menuElement);
      this.menuElement = null;
    }
  }
}