import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ImageCropperComponent, ImageCroppedEvent, LoadedImage, ImageTransform } from 'ngx-image-cropper';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-image-view',
  templateUrl: './image-view.component.html',
  styleUrls: ['./image-view.component.scss']
})
export class ImageViewComponent implements OnInit {
  @Input() image:any={}
  @Input() imageUrl: string = '';
  @Input() imageName: string = '';
 
  @ViewChild('image') imageElement!: ElementRef<HTMLImageElement>;
  @ViewChild('imageContainer') containerElement!: ElementRef<HTMLDivElement>;
constructor(public activeModal: NgbActiveModal, private sanitizer: DomSanitizer, private genericService:GenericService) { }
private _scale: number = 1;
private rotation: number = 0;
private panPosition = { x: 0, y: 0 };
isPanning = false;
private lastPanPosition = { x: 0, y: 0 };
private imageNaturalSize = { width: 0, height: 0 };

// Configuration
private readonly ZOOM_STEP = 0.1;
private readonly MAX_ZOOM = 3;
private readonly MIN_ZOOM = 0.2;
private readonly ROTATION_STEP = 90;
public get scale(): number {
  return this._scale;  // Rename your existing private scale variable to _scale
}

ngOnInit(): void {
    this.imageUrl = this.image?.src
}
closeModel(): void {
  this.activeModal.close();
}

zoomIn(): void {
  if (this.scale < this.MAX_ZOOM) {
    const prevScale = this._scale;
    this._scale = Math.min(this.MAX_ZOOM, this.scale + this.ZOOM_STEP);
    this.zoomFromCenter(prevScale);
  }
}

zoomOut(): void {
  if (this.scale > this.MIN_ZOOM) {
    const prevScale = this._scale;
    this._scale = Math.max(this.MIN_ZOOM, this.scale - this.ZOOM_STEP);
    this.zoomFromCenter(prevScale);
  }
}

private zoomFromCenter(prevScale: number): void {
  const container = this.containerElement.nativeElement;
  const image = this.imageElement.nativeElement;

  // Calculate the center point of the container
  const centerX = container.clientWidth / 2;
  const centerY = container.clientHeight / 2;

  // Adjust pan position based on the center point
  const scaleFactor = this._scale / prevScale;
  this.panPosition.x = centerX - (centerX - this.panPosition.x) * scaleFactor;
  this.panPosition.y = centerY - (centerY - this.panPosition.y) * scaleFactor;

  this.constrainPanPosition();
  this.updateTransform();
}

rotateLeft(): void {
  this.rotation = (this.rotation - this.ROTATION_STEP) % 360;
  this.constrainPanPosition();
  this.updateTransform();
}

rotateRight(): void {
  this.rotation = (this.rotation + this.ROTATION_STEP) % 360;
  this.constrainPanPosition();
  this.updateTransform();
}

reset(): void {
  this._scale = 1;
  this.rotation = 0;
  this.panPosition = { x: 0, y: 0 };
  this.updateTransform();
}

onMouseWheel(event: WheelEvent): void {
  event.preventDefault();
  const delta = event.deltaY * -0.01;
  const prevScale = this._scale;
  const newScale = Math.max(this.MIN_ZOOM, Math.min(this.MAX_ZOOM, this.scale + delta));
  
  if (newScale !== this.scale) {
    this._scale = newScale;
    this.zoomFromCenter(prevScale);
  }
}

startPan(event: MouseEvent): void {
  event.preventDefault();
  this.isPanning = true;
  this.lastPanPosition = {
    x: event.clientX,
    y: event.clientY
  };
}

pan(event: MouseEvent): void {
  if (!this.isPanning) return;

  const deltaX = event.clientX - this.lastPanPosition.x;
  const deltaY = event.clientY - this.lastPanPosition.y;

  this.panPosition.x += deltaX;
  this.panPosition.y += deltaY;
  
  this.lastPanPosition = {
    x: event.clientX,
    y: event.clientY
  };

  this.constrainPanPosition();
  this.updateTransform();
}

endPan(): void {
  this.isPanning = false;
}

private constrainPanPosition(): void {
  const container = this.containerElement.nativeElement;
  const image = this.imageElement.nativeElement;
  
  const isRotated = this.rotation % 180 !== 0;
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  
  const scaledImageWidth = isRotated ? 
    image.naturalHeight * this.scale : 
    image.naturalWidth * this.scale;
  const scaledImageHeight = isRotated ? 
    image.naturalWidth * this.scale : 
    image.naturalHeight * this.scale;

  const maxX = Math.max(0, (scaledImageWidth - containerWidth) / 2);
  const maxY = Math.max(0, (scaledImageHeight - containerHeight) / 2);

  this.panPosition.x = Math.max(-maxX, Math.min(maxX, this.panPosition.x));
  this.panPosition.y = Math.max(-maxY, Math.min(maxY, this.panPosition.y));
}

getTransform(): string {
  return `translate(${this.panPosition.x}px, ${this.panPosition.y}px) 
          scale(${this.scale}) 
          rotate(${this.rotation}deg)`;
}

private updateTransform(): void {
  if (this.imageElement) {
    this.imageElement.nativeElement.style.transform = this.getTransform();
  }
}

onImageLoad(): void {
  const img = this.imageElement.nativeElement;
  const container = this.containerElement.nativeElement;
  
  this.imageNaturalSize = {
    width: img.naturalWidth,
    height: img.naturalHeight
  };

  // Calculate the scale to fit the image within the container
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  
  const widthRatio = containerWidth / img.naturalWidth;
  const heightRatio = containerHeight / img.naturalHeight;
  
  // Use the smaller ratio to ensure image fits both dimensions
  this._scale = Math.min(widthRatio, heightRatio, 1);
  
  // Center the image
  this.panPosition = { x: 0, y: 0 };
  this.rotation = 0;
  this.updateTransform();
}
}