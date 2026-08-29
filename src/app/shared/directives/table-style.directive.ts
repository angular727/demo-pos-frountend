import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import { SettingsService } from 'src/app/services/settings.service';
import { GlobalSettings } from '../constant/usersStyles';


@Directive({
  selector: '[tableStyle]'
})
export class tableStyleDirective {
  // @Input() backgroundColor: string ='#ac3f4a';
  @Input() tableHeader: string
 
  tableHeaderColor:any ;// 'rgb(77 81 167)';
  localUsername:any;
  globalSettings: GlobalSettings
  subscription:any;
  constructor(private el: ElementRef, private renderer: Renderer2,

    private settingsService:SettingsService, ) {

      const localUser = localStorage.getItem('JWT');
      this.localUsername = JSON.parse(localUser).username;
      this.subscription=  this.settingsService.getGlobalSettings().subscribe(settings => {
        if(settings?.styling){
          this.globalSettings = settings;
          this.tableHeaderColor = this.globalSettings.styling.tableHeaderColor
          this.changetableHeaderColor()
        }
        
      });
  
    }

  ngOnInit() {

     this.changetableHeaderColor()
   
            
}
// / Helper function to control darkness level
// Helper function to control darkness level
 makeDarker = (hexColor: string, darknessLevel: number = 0.1) => {
  // Convert hex to RGB
  const hexToRgb = (hex: string): number[] => 
    hex.match(/\w\w/g).map(x => parseInt(x, 16));

  // Convert RGB to HSL
  const rgbToHsl = (r: number, g: number, b: number): number[] => {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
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
  };

  // Convert HSL to RGB
  const hslToRgb = (h: number, s: number, l: number): number[] => {
    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  };

  // Convert RGB to Hex
  const rgbToHex = (r: number, g: number, b: number): string =>
    '#' + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');

  // Main color darkening logic
  const rgbColor = hexToRgb(hexColor);
  const hslColor = rgbToHsl(rgbColor[0], rgbColor[1], rgbColor[2]);
  
  // Adjust lightness to make color darker
  const darkerLightness = Math.max(0, hslColor[2] * (1 - darknessLevel));
  const darkerRgbColor = hslToRgb(hslColor[0], hslColor[1], darkerLightness);
  
  return rgbToHex(darkerRgbColor[0], darkerRgbColor[1], darkerRgbColor[2]);
};


changetableHeaderColor(){

  // Usage examples with different darkness levels:
const color = this.tableHeaderColor;

// Slightly darker (10% reduction)
const slightlyDarker = this.makeDarker(color, 0.2);  

// Moderately darker (30% reduction)
const moderatelyDarker = this.makeDarker(color, 0.3); 

// Much darker (50% reduction)
const muchDarker = this.makeDarker(color, 0.5);

// Very dark (70% reduction)
const veryDark = this.makeDarker(color, 0.7);

// Almost black (90% reduction)
const almostBlack = this.makeDarker(color, 0.9);


if (this.tableHeader == 'header') {
    this.renderer.setStyle(this.el.nativeElement, 'background-color', this.tableHeaderColor);
} else {

  this.renderer.setStyle(this.el.nativeElement, 'background-color', slightlyDarker);
}

// Add hover styles for nav items
// if (this.tableHeader === 'navItem') {
//   // Create hover effect using mouseover/mouseout
//   this.renderer.listen(this.el.nativeElement, 'mouseover', () => {
//     this.renderer.setStyle(this.el.nativeElement, 'background-color', moderatelyDarker);
//     this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.3s ease');
//   });

//   this.renderer.listen(this.el.nativeElement, 'mouseout', () => {
//     this.renderer.setStyle(this.el.nativeElement, 'background-color', this.tableHeaderColor);
//   });
// }
  // Add cursor pointer
//   this.renderer.setStyle(this.el.nativeElement, 'cursor', 'pointer');
  // console.log("almostBlack ",moderatelyDarker,this.sidebarHeader)
  // if(this.sidebarHeader =='header'){
  //   this.renderer.setStyle(this.el.nativeElement, 'background-color',slightlyDarker );
  // }else{
  //   this.renderer.setStyle(this.el.nativeElement, 'background-color',this.sidebarColor );
  // }
  // Apply the gradient with the darker color
//  this.renderer.setStyle(this.el.nativeElement, 'background-image', `linear-gradient(to top, ${this.sidebarColor}, ${darkerHexColor})`);


}

ngOnDestroy(){
  this.subscription?.unsubscribe();
}
}
