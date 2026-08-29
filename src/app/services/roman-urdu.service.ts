// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root'
// })
// export class RomanUrduService {

//   private map: any = {
//     'a': 'ا', 'b': 'ب', 'c': 'ک', 'd': 'د', 'e': 'ی', 'f': 'ف',
//     'g': 'گ', 'h': 'ہ', 'i': 'ی', 'j': 'ج', 'k': 'ک', 'l': 'ل',
//     'm': 'م', 'n': 'ن', 'o': 'و', 'p': 'پ', 'q': 'ق', 'r': 'ر',
//     's': 'س', 't': 'ٹ', 'u': 'و', 'v': 'و', 'w': 'و', 'x': 'کس',
//     'y': 'ی', 'z': 'ز', ' ': ' '
//   };

//   convert(text: string): string {
//     return text.toLowerCase()
//       .split('')
//       .map(char => this.map[char] || char)
//       .join('');
//   }
// }
// translation.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {

  // Common terms / units mapping
  private dictionary: { [key: string]: string } = {
    'Piece': 'پیسی',
    'Carton': 'کارٹن',
    'Kg': 'کلو',
    'g': 'گرام',
    'ml': 'ملی لیٹر'
  };

  // Regex to detect numbers + units
  private unitRegex = /(\d+)(g|kg|ml)/gi;

  translate(text: string): string {
    // Replace numbers + units automatically
    text = text.replace(this.unitRegex, (_, num, unit) => `${num} ${this.dictionary[unit] || unit}`);

    // Replace common words from dictionary
    Object.keys(this.dictionary).forEach(key => {
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      text = text.replace(regex, this.dictionary[key]);
    });

    return text;
  }
}
