import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { ImageUploadService } from 'src/app/services/imageUploadService';
import { FileUpload, UploadService } from 'src/app/services/upload-service/upload.service';



@Component({
  selector: 'app-upload-image',
  templateUrl: './upload-image.component.html',
  styleUrls: ['./upload-image.component.scss']
})
export class UploadImageComponent implements OnInit {
  @Output() imageUrlEvent = new EventEmitter<any>();
  @Output() removeImageEvent = new EventEmitter<any>();
  @Output() indexEvent = new EventEmitter<any>();
  @Output() imageUrlRemoveEvent = new EventEmitter<any>();
  @Output() loading = new EventEmitter<boolean>();
  @ViewChild('fileInput', { static: false }) fileInput!: ElementRef;
  @Input() label: string = 'Upload Image';;
  @Input() incomingImages:string[]=[];
  @Input() emptyInputFile = false;
  @Input() index = 0;
  selectedFile!: any;
  imageURL!: string;
  imageUrl:string = '';
  imageUrls: string[] = [];
  uploads: { inProgress: boolean; progress: number }[] = [];

  loader:boolean = false
  constructor(private uploadService: UploadService, ) {}

  ngOnInit(): void {
    // if(this.incomingImages.length > 0){
    //   this.imageUrls = this.incomingImages;
    //   console.log("imageUrls", this.imageUrls);
    // }
     if (this.incomingImages.length > 0) {
      // ✅ Filter out empty strings from incoming images
      this.imageUrls = this.incomingImages.filter(img => img.trim() !== '');
      console.log("Filtered imageUrls", this.imageUrls);
    }
  }

  

  onFileSelected(event: any): void {

    const files: FileList = event.target.files;

    const fileUpload: FileUpload = {
      file: files[0],
      url: '',
      key:'',
      name: files[0].name
    };
    this.selectedFile = fileUpload;
   
    this.uploads.push({ inProgress: true, progress: 0 }); // Add new upload entry
    this.onUpload(this.uploads.length - 1);
    // for (let i = 0; i < files.length; i++) {
    //   const file: File = files[i];
    //   if (file) {
    
    //     // const reader = new FileReader();
    //     // reader.readAsDataURL(file);
    //     // reader.onload = () => {
    //     //   this.imageUrls.push(reader.result as string);
    //     // };
    //   }
    // }
  }

  removeImage(index: number): void {

    const imageUrlToRemove = this.imageUrls[index];
    this.removeImageEvent.emit({index:index, url:imageUrlToRemove})
         this.imageUrls.splice(index, 1);
      this.imageUrlEvent.emit(this.imageUrls);
    
      this.resetInput()
   
    
      

  }
  
  ngOnChanges(changes: SimpleChanges) {
    // this.emptyInputFile = changes['emptyInputFile'].currentValue;
    if(this.emptyInputFile) {
      this.resetInput();
    }

    // changes.prop contains the old and the new value...
  }
resetInput(){
  this.fileInput.nativeElement.value = '';
  this.emptyInputFile = false;
  this.imageURL = ''
}
  // onUpload() {
  //   this.loader=true
  //   if (this.selectedFile) {
  //     this.uploadService.pushFileToStorage(this.selectedFile).subscribe(
  //       ({ progress, downloadURL }) => {
  //         if (progress) {
  //           console.log(`Uploading... ${progress}%`);
  //         }
  //         if (downloadURL) {
  //           console.log(`Download URL: inside common upload ${downloadURL}`);
  //           this.imageUrls.push(downloadURL);
  //           this.imageUrlEvent.emit(this.imageUrls);
  //           this.loader=false
  //         }
  //       },
  //       (error) => {
  //         console.error('Error uploading file:', error);
  //       },
  //       () => {
  //         console.log('File uploaded successfully');
  //       }
  //     );
  //   }
  // }



  // .....................................................................................................
  // Inside your component class
uploadProgress: number = 0; // Define a variable to hold the progress value

onUpload(index) {
  this.loader=true;
  this.loading.emit(this.loader)
  if (this.selectedFile) {
    this.uploadService.pushFileToStorage(this.selectedFile).subscribe(
      ({ progress, downloadURL }) => {
        if (progress) {
          console.log(`Uploading... ${progress}%`);
          this.uploadProgress = progress; // Update the progress value
          this.uploads[index].progress = progress;
        }
        if (downloadURL && downloadURL.trim() !== '') {
          console.log(`Download URL: inside common upload ${downloadURL}`);
          this.imageUrls.push(downloadURL);
          this.imageUrlEvent.emit(this.imageUrls);
          this.indexEvent.emit(this.index);
          this.uploads[index].inProgress = false;
          this.loader=false
          this.loading.emit(this.loader)
        }
      },
      (error) => {
        console.error('Error uploading file:', error);
      },
      () => {
        console.log('File uploaded successfully');
        this.uploadProgress = 0; // Reset the progress value after successful upload
      }
    );
  }
}

// removeImages(index: number) {
//   this.imageUrls.splice(index, 1);
// }


}
