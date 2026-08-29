import { Injectable } from '@angular/core';
import { HttpClient, HttpBackend } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImgbbService {
  private readonly apiKey = 'f52c4cbb9855873dcb2c692905f11658';
  private httpCustom: HttpClient;

  constructor(handler: HttpBackend) {
    // ❌ Ye line interceptors ko bypass kar degi (Token nahi jayega)
    this.httpCustom = new HttpClient(handler);
  }

  uploadImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', file);

    // ✅ Hum httpCustom use kar rahe hain
    return this.httpCustom.post(
      `https://api.imgbb.com/1/upload?key=${this.apiKey}`, 
      formData
    );
  }
}