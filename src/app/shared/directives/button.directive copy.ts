import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';


import { distinctUntilChanged } from 'rxjs/operators';
import { SettingService } from 'src/app/services/settings/setting.service';


@Directive({
  selector: '[appButton]'
})
export class ButtonDirective{
  @Input() backgroundColor: string ='#dc3545';
  @Input() opacity: number=1;
 
  buttonColor:any  // 'rgb(77 81 167)';
  localUsername:any;
  tableHeaderColor1:any = '#dc3545' //'rgb(143 137 184)';
  subscription:any;
  constructor(private el: ElementRef, private renderer: Renderer2,
 private authService: AuthService,
    private settingService:SettingService ) {

      
      this.subscription = this.settingService.data$
      .pipe(distinctUntilChanged((prev, curr) => prev?.styles === curr?.styles && prev?.complaintHeadings === curr?.complaintHeadings))
      .subscribe(({styles, complaintHeadings }) => {

        if(styles.buttonColor){
          this.buttonColor = styles.buttonColor;
      
         }else{
          this.buttonColor = '#fd7e14'
         }
         
        
        this.changetableHeaderColor()
       });
  
    }

  ngOnInit() {

     this.changetableHeaderColor()
   
            
}
rgbToHsl(r: number, g: number, b: number): number[] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
      h = s = 0; // achromatic
  } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
  }
  return [h, s, l];
}
// Convert HSL to RGB
hslToRgb(h: number, s: number, l: number): number[] {
  let r, g, b;

  if (s === 0) {
      r = g = b = l; // achromatic
  } else {
      const hue2rgb = (p: number, q: number, t: number) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1 / 6) return p + (q - p) * 6 * t;
          if (t < 1 / 2) return q;
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
          return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

// Convert RGB to hex
rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

// Convert hex to RGB
hexToRgb(hex: string): number[] {
  return hex.match(/\w\w/g).map(x => parseInt(x, 16));
}
 getContrastingColor(r, g, b) {
  // Calculate the perceptive luminance
  let luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // If luminance is greater than 0.5, return black, otherwise white
  return luminance > 0.5 ? [0, 0, 0] : [255, 255, 255];
}
changetableHeaderColor(){

  const hexToRgb = (hex: string): number[] => hex.match(/\w\w/g).map(x => parseInt(x, 16));

  const rgbColor = hexToRgb(this.buttonColor);
  const hslColor = this.rgbToHsl(rgbColor[0], rgbColor[1], rgbColor[2]);
  
  // Adjust lightness to make the color slightly darker (e.g., reduce it by 10%)
  const darkerLightness = hslColor[2] * 0.7; // Reduce lightness by 10%
  const darkerLightnessText = hslColor[2] * 0.1; // Reduce lightness by 10%
  const darkerRgbColor = this.hslToRgb(hslColor[0], hslColor[1], darkerLightness);
  // Convert the darker color back to HEX (optional)


// Get a contrasting text color
const contrastingTextColor = this.getContrastingColor(darkerRgbColor[0], darkerRgbColor[1], darkerRgbColor[2]);

// Convert the contrasting text color back to HEX (optional)
const contrastingTextHexColor = `#${contrastingTextColor.map(x => x.toString(16).padStart(2, '0')).join('')}`;



  // Convert RGB back to hex
  const darkerHexColor = this.rgbToHex(darkerRgbColor[0], darkerRgbColor[1], darkerRgbColor[2]);
  
  // Apply the gradient with the darker color
  // this.renderer.setStyle(this.el.nativeElement, 'background-image', `linear-gradient(to top, ${this.buttonColor}, ${darkerHexColor})`);
  this.renderer.setStyle(this.el.nativeElement, 'background-color',this.buttonColor );
  // #2d2926
  this.renderer.setStyle(this.el.nativeElement, 'color',contrastingTextHexColor );
  // Set border
this.renderer.setStyle(this.el.nativeElement, 'border', '1px solid');

// Set border color
this.renderer.setStyle(this.el.nativeElement, 'border-color',`${darkerHexColor}`); 

// Add hover effect
   // Add hover effect with transition
this.renderer.listen(this.el.nativeElement, 'mouseenter', () => {
  // this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-image 1s ease'); // Add transition
  this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.5s ease');

  // this.renderer.setStyle(this.el.nativeElement, 'background-image', `linear-gradient(to top, ${darkerHexColor}, ${darkerHexColor})`);//
  this.renderer.setStyle(this.el.nativeElement, 'background-color', darkerHexColor );
});

// Remove hover effect with transition
this.renderer.listen(this.el.nativeElement, 'mouseleave', () => {
  this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.5s ease'); // Add transition
  // this.renderer.setStyle(this.el.nativeElement, 'background-image', `linear-gradient(to top, ${this.buttonColor}, ${darkerHexColor})`);
  this.renderer.setStyle(this.el.nativeElement, 'background-color', this.buttonColor );
});
                // this.renderer.setStyle(this.el.nativeElement, 'background-color',this.buttonColor );
                // this.renderer.setStyle(this.el.nativeElement, '--scrollbar-color:',"blue" );

}
// hexToRgb(hex) {
//   var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
//   return result ? {
//     r: parseInt(result[1], 16),
//     g: parseInt(result[2], 16),
//     b: parseInt(result[3], 16)
//   } : null;
// } 

ngOnDestroy(){
  this.subscription.unsubscribe();
}
  
}
