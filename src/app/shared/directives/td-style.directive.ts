import { Directive, ElementRef, Renderer2, OnInit, Input, HostListener } from '@angular/core';
import { ClipboardService } from 'ngx-clipboard';
import { SettingService } from 'src/app/services/settings/setting.service';

@Directive({
  selector: '[appTdStyle]'
})
export class TdStyleDirective implements OnInit {
    // @Input() appTdStyle: any;
    @Input() textToCopy: string;
    subscription;
    appTdStyle: any;
  constructor(private elementRef: ElementRef, private renderer: Renderer2, private clipboardService: ClipboardService,
     private settingService: SettingService) {

    this.subscription =this.settingService.data$.subscribe(({ styles, complaintHeadings}) => {
       if(Object.keys(styles).length > 0){

        if(styles.tabelWidth =='fixed'){
            this.appTdStyle = {
                'display': 'block',
                'width': '108px',
               'white-space': 'nowrap', /* Prevent text from wrapping */
                'overflow': 'hidden', /* Hide any overflowing content */
                'text-overflow': 'ellipsis', 
            }
        }else{
            this.appTdStyle = {
                'display': 'block',
                'width': '100%',
               
                'overflow': 'visible', /* Hide any overflowing content */
                'text-overflow': 'unset', 
            }


        }
        
        this.setStyle()
       
      }
    })
  }

  
  ngOnInit() {
    
    if (this.appTdStyle) {
        // Apply each style dynamically
        for (const style in this.appTdStyle) {
          if (this.appTdStyle.hasOwnProperty(style)) {
            this.renderer.setStyle(this.elementRef.nativeElement, style, this.appTdStyle[style]);
          }
        }
      }
  }
  ngOnChanges() {
    this.setStyle()

}
setStyle(){
    if (this.appTdStyle) {
        // Apply each style dynamically
        for (const style in this.appTdStyle) {
          if (this.appTdStyle.hasOwnProperty(style)) {
            this.renderer.setStyle(this.elementRef.nativeElement, style, this.appTdStyle[style]);
          }
        }
      }
  }


  @HostListener('dblclick') onDoubleClick() {
    if (this.textToCopy) {
        this.clipboardService.copy(this.textToCopy);
        const messageElement = document.createElement('div');
        messageElement.textContent = 'Text copied to clipboard!';
        messageElement.style.cssText = `
          position: fixed;
          top: 2%;
          left: 25%;
          transform: translate(-50%, -50%);
          background-color: #333;
          color: #fff;
          padding: 10px;
          border-radius: 5px;
          z-index: 9999;
        `;
        document.body.appendChild(messageElement);
        setTimeout(() => {
          document.body.removeChild(messageElement);
        }, 2000); // Adjust duration as needed
      }
    }

    ngOnDestroy(){
      this.subscription.unsubscribe();
    }
  
}