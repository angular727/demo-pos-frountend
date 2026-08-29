import { Component, Input, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { TriggerNames } from '../constant/popupTriggers';
// First, let's define the image interface
interface ImageObject {
  url: string;
  name?: string;
  [key: string]: any; // For any additional properties
}

@Component({
  selector: 'app-lazzy-image',
  templateUrl: './lazzy-image.component.html',
  styleUrls: ['./lazzy-image.component.scss']
})
export class LazzyImageComponent implements OnInit {
  @Input() imageObject: any
  @Input() alt: string = '';
  @Input() styles: any = '';
  isLoaded = false;
  private imagePreviewSubscription?: Subscription;

  constructor(private popupService: PopupService) {}

  ngOnInit() {
    console.log('imageObject', this.imageObject);
    // Preload the image
    if (this.imageObject) {
      const img = new Image();
      img.src = this.imageObject;
    }

  }

  onImageLoad() {
    this.isLoaded = true;
  }

  onImageError() {
    console.error('Failed to load image:', this.imageObject);
  }

  openImagePreview(imageObject: any) {
    // Create a copy of the image object to avoid mutations
    const imageData = { src: imageObject };
    
    this.imagePreviewSubscription = this.popupService
      .openModal(TriggerNames.image, imageData)
      .subscribe({
        next: (result: any) => {
          if (result) {
            
          }
        },
        error: (error) => {
          console.error('Preview error:', error);
        }
      });
  }

  ngOnDestroy() {
    if (this.imagePreviewSubscription) {
      this.imagePreviewSubscription.unsubscribe();
    }
  }
}