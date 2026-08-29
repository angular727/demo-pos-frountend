import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

declare const require: any;
const pdfMake = require('pdfmake/build/pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

@Injectable({
  providedIn: 'root'
})
export class UrduInvoicePdfService { // Class ka naam aapki file ke mutabiq
  logoConvertedToBase64: string = '';

  // ============================================================
  // TRANSLATION DICTIONARY
  // ============================================================
  private phrases: { [key: string]: string } = {
    'personal care': 'پرسنل کیئر', 'baby care': 'بے بی کیئر', 'skin care': 'اسکن کیئر', 'hair care': 'ہیئر کیئر',
    'oral care': 'اورل کیئر', 'home care': 'ہوم کیئر', 'household': 'گھریلو سامان', 'grocery': 'گروسری',
    'beverages': 'مشروبات', 'frozen food': 'فروزن فوڈ', 'instant food': 'انسٹنٹ فوڈ', 'bakery': 'بیکری',
    'dry fruit': 'خشک میوہ', 'fresh fruit': 'تازہ پھل', 'vegetables': 'سبزیاں', 'snacks': 'اسنیکس',
    'aloe vera': 'ایلو ویرا', 'candy land': 'کینڈی لینڈ', 'ticky pack': 'ٹکی پیک',
    'kg/gm': 'کلو / گرام', 'kg/g': 'کلو / گرام', 'ltr/ml': 'لیٹر / ملی لیٹر', 'l/ml': 'لیٹر / ملی لیٹر',
    'pcs/pack': 'عدد / پیک', 'gm/pack': 'گرام / پیک',
  };

  private dictionary: { [key: string]: string } = {
    'candy': 'کینڈی', 'candies': 'کینڈیز', 'ticky': 'ٹکی', 'tickey': 'ٹکی', 'tikki': 'ٹکی',
    'aloe': 'ایلو', 'vera': 'ویرا', 'rs': 'روپے', 'rupees': 'روپے', 'pkr': 'روپے',
    'moisturizing': 'موسچرائزنگ', 'moisturising': 'موسچرائزنگ',
    '&': 'اور', 'and': 'اور', 'with': 'کے ساتھ', 'without': 'کے بغیر', 'of': 'کا', 'for': 'کے لیے', 'in': 'میں', 'on': 'پر',
    'new': 'نیا', 'special': 'خاص', 'super': 'سپر', 'best': 'بہترین',
    'kg': 'کلو', 'gm': 'گرام', 'g': 'گرام', 'mg': 'ملی گرام', 'ltr': 'لیٹر', 'l': 'لیٹر', 'ml': 'ملی لیٹر',
    'pcs': 'عدد', 'pc': 'عدد', 'piece': 'پیٖس', 'pieces': 'پیٖس', 'pack': 'پیک', 'packet': 'پیکٹ',
    'sachet': 'ساشے', 'bundle': 'بنڈل', 'box': 'ڈبہ', 'carton': 'کارٹن', 'case': 'کریٹ',
    'bottle': 'بوتل', 'jar': 'جار', 'tin': 'ٹن', 'can': 'کین', 'pouch': 'پاؤچ', 'bag': 'تھیلا',
    'polybag': 'پولی بیگ', 'roll': 'رول', 'tube': 'ٹیوب', 'tub': 'ٹب', 'bucket': 'بالٹی',
    'single': 'سنگل', 'double': 'ڈبل', 'pair': 'جوڑا', 'set': 'سیٹ', 'dozen': 'درجن', 'doz': 'درجن',
    'family': 'فیملی', 'jumbo': 'جمبو', 'mini': 'منی', 'mega': 'میگا', 'economy': 'اکانومی',
    'budget': 'بجٹ', 'refill': 'ریفل', 'promo': 'پرومو', 'free': 'فری', 'extra': 'ایکسٹرا',
    'oil': 'آئل', 'powder': 'پاؤڈر', 'cream': 'کریم', 'mix': 'مکس', 'salt': 'نمک', 'sugar': 'چینی',
    'bar': 'بار', 'spray': 'اسپرے', 'wash': 'واش', 'cleaner': 'کلینر', 'white': 'سفید', 'red': 'لال',
    'green': 'ہرا', 'blue': 'نیلا', 'black': 'کالا', 'yellow': 'پیلا', 'pink': 'پنک', 'orange': 'مالٹا',
    'lemon': 'لیموں', 'lime': 'لائم', 'coconut': 'ناریل', 'almond': 'بادام', 'honey': 'شہد',
    'atta': 'آٹا', 'flour': 'آٹا', 'wheat': 'گندم', 'maida': 'میدہ', 'suji': 'سوجی', 'besan': 'بیسن',
    'cornflour': 'کارن فلور', 'rice': 'چاول', 'basmati': 'باسمتی', 'sela': 'سیلہ', 'broken': 'ٹوٹا',
    'brown': 'براؤن', 'shakar': 'شکر', 'gur': 'گڑ', 'iodized': 'آیوڈین ملا', 'cooking': 'ککنگ',
    'ghee': 'گھی', 'banaspati': 'بناسپتی', 'olive': 'زیتون', 'corn': 'کارن', 'canola': 'کینولا',
    'sunflower': 'سورج مکھی', 'mustard': 'سرسوں', 'soybean': 'سویا بین', 'vegetable': 'ویجی ٹیبل',
    'tea': 'چائے', 'coffee': 'کافی', 'instant': 'انسٹنٹ', 'beans': 'بیج', 'ground': 'پسی ہوئی',
    'pulse': 'دال', 'pulses': 'دالیں', 'daal': 'دال', 'lentils': 'دالیں', 'moong': 'مونگ', 'mash': 'ماش',
    'masoor': 'مسور', 'chana': 'چنا', 'gram': 'چنا', 'kabli': 'قابلی', 'lobia': 'لوبیا',
    'masala': 'مصالحہ', 'spices': 'مصالحہ جات', 'chilli': 'مرچ', 'chillies': 'مرچیں', 'whole': 'ثابت',
    'turmeric': 'ہلدی', 'haldi': 'ہلدی', 'coriander': 'دھنیا', 'dhania': 'دھنیا', 'cumin': 'زیرہ',
    'zeera': 'زیرہ', 'pepper': 'مرچ', 'clove': 'لونگ', 'cardamom': 'الائچی', 'cinnamon': 'دار چینی',
    'garlic': 'لہسن', 'ginger': 'ادرک', 'paste': 'پیسٹ', 'onion': 'پیاز', 'fried': 'تلی ہوئی',
    'anise': 'بادیان', 'fenugreek': 'میتھی', 'fennel': 'سونف', 'ajwain': 'اجوائن', 'chaat': 'چاٹ',
    'tikka': 'تکہ', 'biryani': 'بریانی', 'pulao': 'پلاؤ', 'qorma': 'قورمہ', 'nihari': 'نہاری',
    'haleem': 'حلیم', 'karahi': 'کڑاہی', 'achar': 'اچار', 'pickle': 'اچار', 'vinegar': 'سرکہ',
    'sauce': 'ساس', 'ketchup': 'کیچپ', 'mayonnaise': 'مایونیز', 'soy': 'سویا', 'soya': 'سویا',
    'milk': 'دودھ', 'dairy': 'ڈیری', 'liquid': 'مائع', 'uht': 'یو ایچ ٹی', 'yogurt': 'دہی', 'curd': 'دہی',
    'lassi': 'لسی', 'raita': 'رائتہ', 'butter': 'مکھن', 'margarine': 'مارجرین', 'cheese': 'چیز',
    'slice': 'سلائس', 'cheddar': 'چیڈر', 'mozzarella': 'موزریلا', 'whipping': 'وہپنگ', 'bread': 'بریڈ',
    'milky': 'ملکی', 'bran': 'بران', 'bun': 'بن', 'burger': 'برگر', 'rusk': 'رسک', 'cake': 'کیک',
    'biscuit': 'بسکٹ', 'biscuits': 'بسکٹ', 'cookies': 'کوکیز', 'wafer': 'ویفر', 'egg': 'انڈہ',
    'eggs': 'انڈے', 'farm': 'فارم', 'desi': 'دیسی', 'apple': 'سیب', 'banana': 'کیلا', 'mango': 'آم',
    'grapes': 'انگور', 'melon': 'خربوزہ', 'watermelon': 'تربوز', 'peach': 'آڑو', 'apricot': 'خوبانی',
    'pomegranate': 'انار', 'guava': 'امرود', 'papaya': 'پپیتا', 'dates': 'کھجور', 'khajoor': 'کھجور',
    'strawberry': 'اسٹرابیری', 'berry': 'بیری', 'potato': 'آلو', 'tomato': 'ٹماٹر', 'cucumber': 'کھیرا',
    'carrot': 'گاجر', 'spinach': 'پالک', 'peas': 'مٹر', 'cabbage': 'بند گوبھی', 'cauliflower': 'پھول گوبھی',
    'brinjal': 'بینگن', 'okra': 'بھنڈی', 'mint': 'پودینہ', 'drink': 'ڈرنک', 'juice': 'جوس', 'nectar': 'نیکٹر',
    'pulp': 'پلپ', 'water': 'پانی', 'mineral': 'منرل', 'sparkling': 'اسپارکلنگ', 'soda': 'سوڈا',
    'cola': 'کولا', 'soft': 'سافٹ', 'squash': 'اسکوائش', 'sharbat': 'شربت', 'syrup': 'شیرہ',
    'soap': 'صابن', 'bath': 'باتھ', 'shampoo': 'شیمپو', 'conditioner': 'کنڈیشنر', 'mask': 'ماسک',
    'hair': 'ہیئر', 'color': 'کلر', 'dye': 'ڈائی', 'face': 'فیس', 'scrub': 'اسکرب', 'cleanser': 'کلینزر',
    'lotion': 'لوشن', 'moisturizer': 'موسچرائزر', 'sunblock': 'سن بلاک', 'fairness': 'فیئرنس',
    'whitening': 'وائٹننگ', 'talcum': 'ٹेलकम', 'prickly': 'پرکلی', 'heat': 'ہیٹ', 'perfume': 'پرفیوم',
    'body': 'باڈی', 'deodorant': 'ڈیوڈرینٹ', 'roll-on': 'رول آن', 'cologne': 'کولون',
    'toothpaste': 'ٹوتھ پیسٹ', 'toothbrush': 'ٹوتھ برش', 'mouthwash': 'ماؤتھ واش', 'shave': 'شیو',
    'foam': 'فوم', 'gel': 'جل', 'razor': 'ریزر', 'blade': 'بلیڈ', 'sanitary': 'سینیٹری', 'napkin': 'نیپکن',
    'pads': 'پیڈز', 'diaper': 'ڈائپر', 'baby': 'بے بی', 'wipes': 'وائپس', 'tissue': 'ٹشو',
    'detergent': 'ڈیٹرجنٹ', 'washing': 'واشنگ', 'surf': 'سرف', 'laundry': 'لانڈری', 'bleach': 'بلیچ',
    'stain': 'داغ', 'remover': 'ریمور', 'softener': 'سافٹنر', 'dish': 'ڈش', 'scourer': 'کوچا',
    'toilet': 'ٹوائلٹ', 'acid': 'تیزاب', 'phenyl': 'فینائل', 'glass': 'گلاس', 'floor': 'فرش',
    'surface': 'سرفیس', 'insect': 'کیڑے', 'killer': 'مار', 'mosquito': 'مچھر', 'coil': 'کوائل',
    'mat': 'میٹ', 'air': 'ایئر', 'freshener': 'فریشنر', 'match': 'ماچس', 'candle': 'موم بتی',
    'bulb': 'بلب', 'cell': 'سیل', 'battery': 'بیٹری', 'shoe': 'جوتا', 'polish': 'پالش',
    'purple': 'جامنی', 'grey': 'گری', 'silver': 'سلور', 'gold': 'گولڈ', 'light': 'ہلکا', 'dark': 'گہرا',
    'hot': 'گرم', 'chilled': 'ٹھنڈا', 'spicy': 'چٹ پٹا', 'sweet': 'میٹھا', 'salty': 'نمکین', 'sour': 'کھٹا',
    'bitter': 'کڑوا', 'fresh': 'تازہ', 'pure': 'خالص', 'natural': 'قدرتی', 'herbal': 'ہربل',
    'original': 'اصل', 'classic': 'کلاسک', 'regular': 'ریگولر', 'nestle': 'نیسلے', 'coca': 'کوکا',
    'pepsi': 'پیپسی', 'sprite': 'سپرائٹ', 'fanta': 'فانٹا', 'dew': 'ڈیو', 'sting': 'سٹنگ',
    'gourmet': 'گورنمنٹ', 'shezan': 'شیزان', 'mitchells': 'مچلز', 'national': 'نیشنل', 'shan': 'شان',
    'mehran': 'مہران', 'tapal': 'ٹپال', 'vital': 'وائٹل', 'lipton': 'لپٹن', 'supreme': 'سپریم',
    'danedar': 'دانے دار', 'mezan': 'میزان', 'sufi': 'صوفی', 'dalda': 'ڈالڈا', 'kisan': 'کسان',
    'habib': 'حبیب', 'tulip': 'ٹولپ', 'manpasand': 'من پسند', 'lux': 'لکس', 'lifebuoy': 'لائف بوائے',
    'dettol': 'ڈیٹول', 'safeguard': 'سیف گارڈ', 'capri': 'کیپری', 'palmolive': 'پامولیو', 'tibbet': 'تبت',
    'gai': 'گائے', 'sunsilk': 'سن سلک', 'pantene': 'پینٹین', 'head': 'ہیڈ', 'shoulders': 'شولڈرز',
    'dove': 'ڈو', 'clear': 'کلیئر', 'bio': 'بائیو', 'amla': 'آملہ', 'vatika': 'واٹیکا', 'colgate': 'کولگیٹ',
    'close': 'کلوز', 'up': 'اپ', 'pepsodent': 'پیپسوڈنٹ', 'sensodyne': 'سینسو ڈائن', 'doctor': 'ڈاکٹر',
    'medicam': 'میڈیکم', 'forhans': 'فورہینز', 'nexton': 'نیکسٹن', 'nivea': 'نیویا', 'ponds': 'پونڈز',
    'fair': 'فیئر', 'lovely': 'لولی', 'olay': 'اولے', 'care': 'کیئر', 'johnson': 'جانسن', 'english': 'انگلش',
    'lu': 'ایل یو', 'peak': 'پیک', 'freans': 'فرینز', 'bisconni': 'بسکونی', 'sooper': 'سوپر', 'gala': 'گالا',
    'rio': 'ریو', 'party': 'پارٹی', 'candyland': 'کینڈی لینڈ', 'hilal': 'ہلال', 'mayfair': 'مے فیئر',
    'lays': 'لیز', 'kurkure': 'کرکرے', 'cheetos': 'چیٹوز', 'wavy': 'ویوی', 'kabab': 'کباب',
    'lemongrass': 'لیمن گراس', 'vaseline': 'ویزلین', 'macaroni': 'میکرونی', 'spaghetti': 'اسپیگٹی',
    'vermicelli': 'سویاں', 'noodles': 'نوڈلز',
  };

  private sounds: { regex: RegExp, val: string }[] = [
    { regex: /ch/gi, val: 'چ' }, { regex: /sh/gi, val: 'ش' },
    { regex: /kh/gi, val: 'خ' }, { regex: /th/gi, val: 'تھ' },
    { regex: /ph/gi, val: 'ف' }, { regex: /gh/gi, val: 'غ' },
    { regex: /dh/gi, val: 'دھ' }, { regex: /bh/gi, val: 'بھ' },
    { regex: /jh/gi, val: 'جھ' },
    { regex: /tion/gi, val: 'شن' }, { regex: /sion/gi, val: 'شن' },
    { regex: /ing/gi, val: 'نگ' }, { regex: /er$/gi, val: 'ر' },
    { regex: /or$/gi, val: 'ر' }, { regex: /ar$/gi, val: 'ر' },
    { regex: /ly$/gi, val: 'لی' }, { regex: /cy$/gi, val: 'سی' },
    { regex: /ty$/gi, val: 'ٹی' }, { regex: /gy$/gi, val: 'جی' },
    { regex: /ee/gi, val: 'ی' }, { regex: /oo/gi, val: 'و' },
    { regex: /ou/gi, val: 'و' }, { regex: /au/gi, val: 'و' },
    { regex: /ai/gi, val: 'ی' }, { regex: /ea/gi, val: 'ی' },
    { regex: /oa/gi, val: 'و' }, { regex: /ck/gi, val: 'ک' },
  ];

  private charMap: { [key: string]: string } = {
    'a': 'ا', 'b': 'ب', 'c': 'ک', 'd': 'ڈ', 'e': 'ی', 'f': 'ف',
    'g': 'گ', 'h': 'ہ', 'i': 'ی', 'j': 'ج', 'k': 'ک', 'l': 'ل',
    'm': 'م', 'n': 'ن', 'o': 'و', 'p': 'پ', 'q': 'ق', 'r': 'ر',
    's': 'س', 't': 'ٹ', 'u': 'و', 'v': 'و', 'w': 'و', 'x': 'کس',
    'y': 'ی', 'z': 'ز', '&': 'اور'
  };

  constructor(private http: HttpClient) {
    this.imageToBase64('../../../assets/logos/logo2.png');
  }

  // ============================================================
  // TRANSLATION HELPER (Direct implementation to avoid Circular DI)
  // ============================================================
  translateToUrdu(value: string): string {
    if (!value) return '';

    let output = value.toLowerCase().trim();

    // Step 1: Replace Phrases
    Object.keys(this.phrases).forEach(phrase => {
      if (output.includes(phrase)) {
        output = output.replace(phrase, this.phrases[phrase]);
      }
    });

    // Step 2: Handle Numbers
    output = output.replace(/(\d+)\s*(ml|gm|mg|g|kg|ltr|l|pcs|pc|pack)/gi, (match, num, unit) => {
      const u = unit.toLowerCase();
      const urduUnit = this.dictionary[u] || u;
      return `${num} ${urduUnit}`;
    });

    // Step 3: Split and Translate Words
    const words = output.split(/\s+/);
    const translatedWords = words.map(word => {
      if (!/[a-z]/i.test(word)) return word;
      const cleanWord = word.replace(/[^a-z0-9]/gi, '');
      if (!cleanWord) return word;

      if (this.dictionary[cleanWord]) return this.dictionary[cleanWord];

      if (cleanWord.endsWith('s')) {
        const singular = cleanWord.slice(0, -1);
        if (this.dictionary[singular]) return this.dictionary[singular];
        if (cleanWord.endsWith('es')) {
          const singularES = cleanWord.slice(0, -2);
          if (this.dictionary[singularES]) return this.dictionary[singularES];
        }
      }
      return this.transliterateLogic(word);
    });

    return translatedWords.join(' ');
  }

  private transliterateLogic(text: string): string {
    let temp = text;
    this.sounds.forEach(sound => {
      temp = temp.replace(sound.regex, sound.val);
    });

    let result = '';
    for (let i = 0; i < temp.length; i++) {
      const char = temp[i];
      if (this.charMap[char]) {
        if (char === 'a') {
          if (i === 0) result += 'آ';
          else result += 'ا';
        } else if (char === 'i' && i === 0) {
          result += 'ای';
        } else {
          result += this.charMap[char];
        }
      } else {
        result += char;
      }
    }
    return result;
  }

  // =========================================================
  // LOGO & FONT LOADING (CRITICAL FIX FOR SPACES IN FILENAME)
  // =========================================================

  imageToBase64(url: string) {
    this.fileToBase64(url).then((data) => {
      this.logoConvertedToBase64 = data as string;
    }).catch(err => {
      console.error('Logo Error:', err);
      this.logoConvertedToBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    });
  }

  fileToBase64(url: string): Promise<string | ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function () {
        const reader = new FileReader();
        reader.onloadend = function () { resolve(reader.result); };
        reader.readAsDataURL(xhr.response);
      };
      xhr.onerror = () => reject(new Error('Failed to convert file'));
      xhr.open('GET', url);
      xhr.responseType = 'blob';
      xhr.send();
    });
  }

  dateFormatter(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  async loadUrduFont(): Promise<string> {
    try {
      // NOTE: Screenshot mein file name mein spaces hain: 'Jameel Noori Nastaleeq Regular.ttf'
      // Path hum '/assets/fonts/...' use karain ge jo sab se safe hai.
      const fontPath = '/assets/fonts/Jameel Noori Nastaleeq Regular.ttf';
      
      console.log('Loading Font from:', fontPath);

      const fontBlob = await firstValueFrom(
        this.http.get(fontPath, { responseType: 'blob' })
      );

      console.log('Font File Loaded Successfully');

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Only = (reader.result as string).split(',')[1];
          resolve(base64Only);
        };
        reader.onerror = (err) => {
          console.error('Reader Error:', err);
          reject(err);
        };
        reader.readAsDataURL(fontBlob);
      });
    } catch (error) {
      console.error('CRITICAL ERROR: Font nahi mila! Filename check karein.', error);
      return '';
    }
  }

  // =========================================================
  // GENERATE PDF
  // =========================================================
  
  async generatePDF(invoiceData: any): Promise<void> {
    if (!invoiceData) return;

    // 1. Load Font Data
    const urduFontBase64 = await this.loadUrduFont();

    // === MAGIC FIX: Simple Name Use Karein ===
    // Asal file ka naam jo bhi ho, hum memory mein isay 'Urdu.ttf' kahenge
    // taake spaces ka masla khatam ho jaye.
    const internalFontName = 'Urdu.ttf'; 

    // 2. VFS Initialization (Safety Check)
    if (!pdfMake.vfs) {
      pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;
    }
    if (!pdfMake.vfs) {
      pdfMake.vfs = {};
    }

    // 3. Register Font in VFS
    if (urduFontBase64) {
      // Memory mein 'Urdu.ttf' ke naam se save karein
      pdfMake.vfs[internalFontName] = urduFontBase64;
    } else {
      console.warn('Font load nahi hua!');
    }

    const formatAmount = (num: any) => 'Rs.' + parseFloat(Number(num ?? 0).toFixed(2)).toString();

    // 4. Table Logic
    const prepareTableBody = () => {
      const body: any[] = [
        [
          { text: 'Name', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
          { text: 'Price', bold: true, fontSize: 8, alignment: 'right', fillColor: '#f5f5f5' },
          { text: 'Qty', bold: true, fontSize: 8, alignment: 'center', fillColor: '#f5f5f5' },
          { text: 'Disc', bold: true, fontSize: 8, alignment: 'right', fillColor: '#f5f5f5' },
          { text: 'Total', bold: true, fontSize: 8, alignment: 'right', fillColor: '#f5f5f5' }
        ]
      ];

      invoiceData.saleDetail.forEach((item: any) => {
        const originalName = item.productName || '';
        
        const displayName = urduFontBase64 
          ? this.translateToUrdu(originalName) 
          : originalName;

        const qty = Number(item.saleQuantity ?? 0);
        const price = Number(item.salePrice ?? 0);
        const disc = Number(item?.saleDiscount ?? 0);
        const lineTotal = (qty * price) - disc;

        body.push([
          { 
            text: displayName, 
            fontSize: 10, 
            // Yahan humne key 'UrduFont' use ki hai jo niche fonts object mein define hai
            font: urduFontBase64 ? 'UrduFont' : 'Roboto', 
            alignment: urduFontBase64 ? 'right' : 'left',
            margin: [0, 1, 0, 1] 
          },
          { text: price.toString(), alignment: 'right', fontSize: 8 },
          { text: qty.toString(), alignment: 'center', fontSize: 8 },
          { text: disc.toString(), alignment: 'right', fontSize: 8 },
          { text: lineTotal.toString(), alignment: 'right', fontSize: 8 }
        ]);
      });
      return body;
    };

    // 5. Fonts Config
    const fonts = {
      Roboto: {
        normal: 'Roboto-Regular.ttf',
        bold: 'Roboto-Medium.ttf',
        italics: 'Roboto-Italic.ttf',
        boldItalics: 'Roboto-MediumItalic.ttf'
      },
      UrduFont: {
        // Yahan hum 'Urdu.ttf' use kar rahe hain jo humne upar VFS mein set kiya
        normal: internalFontName, 
        bold: internalFontName,
        italics: internalFontName,
        boldItalics: internalFontName
      }
    };

    const docDefinition: any = {
      pageSize: { width: 226.77, height: "auto" },
      pageOrientation: 'portrait',
      pageMargins: [8, 8, 8, 8],
      content: [
        {
          columns: [
            { width: 50, image: this.logoConvertedToBase64, fit: [40, 40], alignment: 'left' },
            { width: '*', stack: [
                { text: 'Ilahi-Bakhsh Grocery Store', fontSize: 11, bold: true, alignment: 'center' },
                { text: 'WhatsApp: 03078113348 | 03032845756', fontSize: 8, bold: true, alignment: 'center', margin: [0, 2, 0, 5] }
              ], margin: [0, 2, 0, 0] }
          ], columnGap: 4, margin: [0, 0, 0, 4]
        },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 218.77, y2: 0, lineWidth: 0.2 }], margin: [0, 2, 0, 3] },
        {
          columns: [
            { width: 105, stack: [
                { text: 'Invoice # ' + invoiceData.orderNo, fontSize: 7.5 },
                { text: 'Cust: ' + ((invoiceData.customerRef?.name || 'Walking').substring(0, 20)), fontSize: 7.5 },
                { text: 'Ph: ' + (invoiceData.customerRef?.phone || 'N/A'), fontSize: 7.5 }
              ] },
            { width: '*', stack: [
                { text: 'Date: ' + this.dateFormatter(invoiceData.saleDate), fontSize: 7.5, alignment: 'right' },
                { text: 'Addr:', fontSize: 7.5, alignment: 'right' },
                { text: (invoiceData?.customerRef?.address || '').substring(0, 30), fontSize: 7, alignment: 'right', lineHeight: 1 }
              ] }
          ], columnGap: 4, margin: [0, 0, 0, 5]
        },
        {
          table: { headerRows: 1, widths: ['46%', '16%', '10%', '10%', '18%'], body: prepareTableBody() },
          layout: { hLineWidth: () => 0.15, vLineWidth: () => 0.15, paddingLeft: () => 1.5, paddingRight: () => 1.5, paddingTop: () => 1, paddingBottom: () => 1 },
          margin: [0, 0, 0, 5]
        },
        {
          stack: [
            { columns: [{ width: 65, text: 'Sub Total', fontSize: 7.5, bold: true }, { width: '*', text: formatAmount(invoiceData.subTotal), fontSize: 7.5, bold: true, alignment: 'right' }], margin: [0, 0, 0, 1] },
            { columns: [{ width: 65, text: 'Total Discount', fontSize: 7.5, bold: true }, { width: '*', text: formatAmount(invoiceData.totalDiscount), fontSize: 7.5, bold: true, alignment: 'right' }], margin: [0, 0, 0, 1] },
            { columns: [{ width: 65, text: 'Total', fontSize: 7.5, bold: true }, { width: '*', text: formatAmount(invoiceData.totalAfterDiscount), fontSize: 7.5, bold: true, alignment: 'right' }], margin: [0, 0, 0, 1] },
            { columns: [{ width: 65, text: 'Received', fontSize: 7.5, bold: true }, { width: '*', text: formatAmount(invoiceData.receivedAmount), fontSize: 7.5, bold: true, alignment: 'right' }], margin: [0, 0, 0, 1] },
          ]
        },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 218.77, y2: 0, lineWidth: 0.5, dash: { length: 2, space: 2 }, lineColor: '#999' }], margin: [0, 8, 0, 4] },
        { stack: [
            { text: '— Thank You for Your Business —', fontSize: 9, bold: true, alignment: 'center', margin: [0, 4, 0, 2], color: '#333' },
            { text: 'We Appreciate Your Trust in Us', fontSize: 7.5, alignment: 'center', margin: [0, 0, 0, 6] },
            { text: 'Note:- Errors may occur. For any issue, please contact us.', fontSize: 7.5, alignment: 'center', margin: [0, 0, 0, 6] }
          ]
        }
      ],
      defaultStyle: { font: 'Roboto', fontSize: 7.5, lineHeight: 1.15, columnGap: 4 }
    };

    const pdf = pdfMake.createPdf(docDefinition, null, fonts);
    pdf.open();
  }
}