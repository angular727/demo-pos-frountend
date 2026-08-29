// barcode.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BarcodeService {
  private scannerActive = new BehaviorSubject<boolean>(false);
  public scannerActive$ = this.scannerActive.asObservable();

  constructor() {}

  /**
   * Generate a random EAN-13 barcode
   */
  generateEAN13(): string {
    // Generate 12 random digits
    let barcode = '';
    for (let i = 0; i < 12; i++) {
      barcode += Math.floor(Math.random() * 10);
    }
    
    // Calculate check digit
    const checkDigit = this.calculateEAN13CheckDigit(barcode);
    return barcode + checkDigit;
  }

  /**
   * Generate a random CODE128 barcode (alphanumeric)
   */
  // generateCODE128(length: number = 12): string {
  //   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  //   let barcode = '';
  //   for (let i = 0; i < length; i++) {
  //     barcode += chars.charAt(Math.floor(Math.random() * chars.length));
  //   }
  //   return barcode;
  // }

  /**
   * Generate a UPC-A barcode
   */
  generateUPCA(): string {
    // Generate 11 random digits
    let barcode = '';
    for (let i = 0; i < 11; i++) {
      barcode += Math.floor(Math.random() * 10);
    }
    
    // Calculate check digit
    const checkDigit = this.calculateUPCACheckDigit(barcode);
    return barcode + checkDigit;
  }

  /**
   * Calculate EAN-13 check digit
   */
  private calculateEAN13CheckDigit(barcode: string): number {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(barcode[i]);
      sum += i % 2 === 0 ? digit : digit * 3;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit;
  }

  /**
   * Calculate UPC-A check digit
   */
  private calculateUPCACheckDigit(barcode: string): number {
    let sum = 0;
    for (let i = 0; i < 11; i++) {
      const digit = parseInt(barcode[i]);
      sum += i % 2 === 0 ? digit * 3 : digit;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit;
  }

  /**
   * Validate barcode format
   */
  validateBarcode(barcode: string, type: 'EAN13' | 'CODE128' | 'UPCA'): boolean {
    switch (type) {
      case 'EAN13':
        if (!/^\d{13}$/.test(barcode)) return false;
        const ean13CheckDigit = this.calculateEAN13CheckDigit(barcode.slice(0, 12));
        return parseInt(barcode[12]) === ean13CheckDigit;
      
      case 'UPCA':
        if (!/^\d{12}$/.test(barcode)) return false;
        const upcaCheckDigit = this.calculateUPCACheckDigit(barcode.slice(0, 11));
        return parseInt(barcode[11]) === upcaCheckDigit;
      
      case 'CODE128':
        return /^[\x00-\x7F]{1,128}$/.test(barcode);
      
      default:
        return false;
    }
  }

  /**
   * Set scanner active state
   */
  setScannerActive(active: boolean): void {
    this.scannerActive.next(active);
  }

  /**
   * Check if barcode already exists in database
   * You should implement this based on your backend API
   */
  async checkBarcodeExists(barcode: string): Promise<boolean> {
    // TODO: Implement API call to check if barcode exists
    // Example:
    // return this.http.get<boolean>(`/api/products/check-barcode/${barcode}`).toPromise();
    return false;
  }






  // generateCODE128(length: number = 3): string {
  //   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    
  //   let barcode = '';
  //   for (let i = 0; i < length; i++) {
  //     barcode += chars.charAt(Math.floor(Math.random() * chars.length));
  //   }
  //   return barcode;
  // }


  // barcode.service.ts

generateCODE128(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  
  let barcode = '';
  
  for (let i = 0; i < 3; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);

    barcode += chars.charAt(randomIndex);
  }
  
  return barcode; 
}
}