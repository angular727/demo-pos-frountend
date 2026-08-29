import { Injectable } from '@angular/core';
import { AngularFireStorage, AngularFireStorageReference, AngularFireUploadTask } from "@angular/fire/compat/storage";
import { NgxImageCompressService } from 'ngx-image-compress';

import { Observable, of } from 'rxjs';
import { catchError, finalize, last, map, startWith, switchMap, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ImageUploadService {
  ref3: AngularFireStorageReference;
  task: AngularFireUploadTask;
  uploadState3: Observable<string>;
  percentage: Observable<number>;
  snapshot: Observable<any>;
  messages: string[] = [];
  imgResultAfterCompress:any;
  ref2:any;
  task2:any;
  uploadState2:any;
  uploadProgress2:any;
  downloadURL2: any;
  Afterphoto: any;
  imgResultAfterCompressBefor: string;
  ref: AngularFireStorageReference;

  uploadState: Observable<string>;
  uploadProgress: Observable<number>;
  downloadURL: Observable<any>;
  Beforephoto: any;
  constructor(private storage: AngularFireStorage, private imageCompress: NgxImageCompressService) { }



  dataURItoFile(dataURI: string, filename: string): File {
    const byteString = atob(dataURI.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);

    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    return new File([ab], filename, { type: 'image/jpeg' });
  }


  uploadFile(datauri: any, name: string): Promise<{ progress: Observable<number>; downloadURL: Observable<string> }> {
    const filePath = `jhevtwo/${name}`;
    const fileRef = this.storage.ref(filePath);

    // Compress the image before uploading
    return this.imageCompress.compressFile(datauri, -1, 50, 50).then(
      (compressedImage) => {

        
        // Create a Blob from the compressed image data
        // const compressedBlob = new Blob([compressedImage]);

        // Create a new File from the Blob with the same name and type
        const compressedFile = this.dataURItoFile(compressedImage, name);

        // Upload the compressed file to Firebase Storage
        const task = this.storage.upload(filePath, compressedFile);

        // Get observable of the upload progress
        const progress: Observable<number> = task.percentageChanges();

        // Get observable of the download URL after the upload is complete
        const downloadURL: Observable<string> = task.snapshotChanges().pipe(
          last(),
          switchMap(() => fileRef.getDownloadURL())
        );

        return { progress, downloadURL };
      },
      (error) => {
        console.error('Error compressing image:', error);
        throw error;
      }
    );
  }
  
  
  
}
