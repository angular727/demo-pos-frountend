import { Directive, HostListener, Input } from '@angular/core';


@Directive({
  selector: '[appCopyText]'
})
export class CopyTextDirective {
  @Input() textToCopy: any;

  constructor() { }

  // @HostListener('dblclick') onDoubleClick() {
  //   if (this.textToCopy) {
  //       this.clipboardService.copy(this.textToCopy);
  //       console.log('Copied!', this.textToCopy);
  //       const messageElement = document.createElement('div');
  //       messageElement.textContent = 'Text copied to clipboard!';
  //       messageElement.style.cssText = `
  //         position: fixed;
  //         top: 2%;
  //         left: 25%;
  //         transform: translate(-50%, -50%);
  //         background-color: #333;
  //         color: #fff;
  //         padding: 10px;
  //         border-radius: 5px;
  //         z-index: 9999;
  //       `;
  //       document.body.appendChild(messageElement);
  //       setTimeout(() => {
  //         document.body.removeChild(messageElement);
  //       }, 2000); // Adjust duration as needed
  //     }
  //   }
}
