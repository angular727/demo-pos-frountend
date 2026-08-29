import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'translateUrdu' })
export class TranslatePipe implements PipeTransform {

  // =================================================================
  // 1. PHRASE MAPPING (Sentence Fixes - Priority #1)
  // =================================================================
  private phrases: { [key: string]: string } = {
    // Categories & Types
    'personal care': 'پرسنل کیئر', 'baby care': 'بے بی کیئر',
    'skin care': 'اسکن کیئر', 'hair care': 'ہیئر کیئر',
    'oral care': 'اورل کیئر', 'home care': 'ہوم کیئر',
    'household': 'گھریلو سامان', 'grocery': 'گروسری',
    'beverages': 'مشروبات', 'frozen food': 'فروزن فوڈ',
    'instant food': 'انسٹنٹ فوڈ', 'bakery': 'بیکری',
    'dry fruit': 'خشک میوہ', 'fresh fruit': 'تازہ پھل',
    'vegetables': 'سبزیاں', 'snacks': 'اسنیکس',
    
    // Specific Product Fixes (Screenshot Fixes)
    'aloe vera': 'ایلو ویرا',
    'candy land': 'کینڈی لینڈ',
    'ticky pack': 'ٹکی پیک',
    
    // Unit Combos (Slash Fix)
    'kg/gm': 'کلو / گرام', 'kg/g': 'کلو / گرام',
    'ltr/ml': 'لیٹر / ملی لیٹر', 'l/ml': 'لیٹر / ملی لیٹر',
    'pcs/pack': 'عدد / پیک', 'gm/pack': 'گرام / پیک',
  };

  // =================================================================
  // 2. MASTER DICTIONARY (Unique Keys Only - No Duplicates)
  // =================================================================
  private dictionary: { [key: string]: string } = {
    // --- SPECIAL CORRECTIONS (User Requested) ---
    'candy': 'کینڈی', 'candies': 'کینڈیز',
    'ticky': 'ٹکی', 'tickey': 'ٹکی', 'tikki': 'ٹکی',
    'aloe': 'ایلو', 'vera': 'ویرا',
    'rs': 'روپے', 'rupees': 'روپے', 'pkr': 'روپے',
    'moisturizing': 'موسچرائزنگ', 'moisturising': 'موسچرائزنگ',

    // --- COMMON CONNECTORS ---
    '&': 'اور', 'and': 'اور', 'with': 'کے ساتھ', 'without': 'کے بغیر',
    'of': 'کا', 'for': 'کے لیے', 'in': 'میں', 'on': 'پر',
    'new': 'نیا', 'special': 'خاص', 'super': 'سپر', 'best': 'بہترین',

    // --- PACKAGING & UNITS ---
    'kg': 'کلو', 'gm': 'گرام', 'g': 'گرام', 'mg': 'ملی گرام',
    'ltr': 'لیٹر', 'l': 'لیٹر', 'ml': 'ملی لیٹر',
    'pcs': 'عدد', 'pc': 'عدد', 'piece': 'پیٖس', 'pieces': 'پیٖس',
    'pack': 'پیک', 'packet': 'پیکٹ', 'sachet': 'ساشے', 'bundle': 'بنڈل',
    'box': 'ڈبہ', 'carton': 'کارٹن', 'case': 'کریٹ',
    'bottle': 'بوتل', 'jar': 'جار', 'tin': 'ٹن', 'can': 'کین',
    'pouch': 'پاؤچ', 'bag': 'تھیلا', 'polybag': 'پولی بیگ',
    'roll': 'رول', 'tube': 'ٹیوب', 'tub': 'ٹب', 'bucket': 'بالٹی',
    'single': 'سنگل', 'double': 'ڈبل', 'pair': 'جوڑا', 'set': 'سیٹ',
    'dozen': 'درجن', 'doz': 'درجن', 'family': 'فیملی', 'jumbo': 'جمبو',
    'mini': 'منی', 'mega': 'میگا', 'economy': 'اکانومی', 'budget': 'بجٹ',
    'refill': 'ریفل', 'promo': 'پرومو', 'free': 'فری', 'extra': 'ایکسٹرا',

    // --- SHARED WORDS (Grocery, Spices, Cosmetics - Defined Once) ---
    'oil': 'آئل', 'powder': 'پاؤڈر', 'cream': 'کریم', 'mix': 'مکس',
    'salt': 'نمک', 'sugar': 'چینی', 'bar': 'بار', 'spray': 'اسپرے',
    'wash': 'واش', 'cleaner': 'کلینر', 'white': 'سفید', 'red': 'لال',
    'green': 'ہرا', 'blue': 'نیلا', 'black': 'کالا', 'yellow': 'پیلا',
    'pink': 'پنک', 'orange': 'مالٹا', 'lemon': 'لیموں', 'lime': 'لائم',
    'coconut': 'ناریل', 'almond': 'بادام', 'honey': 'شہد',

    // --- GROCERY & FOOD ---
    'atta': 'آٹا', 'flour': 'آٹا', 'wheat': 'گندم', 'maida': 'میدہ',
    'suji': 'سوجی', 'besan': 'بیسن', 'cornflour': 'کارن فلور',
    'rice': 'چاول', 'basmati': 'باسمتی', 'sela': 'سیلہ', 'broken': 'ٹوٹا',
    'brown': 'براؤن', 'shakar': 'شکر', 'gur': 'گڑ',
    'iodized': 'آیوڈین ملا', 'cooking': 'ککنگ', 'ghee': 'گھی', 'banaspati': 'بناسپتی',
    'olive': 'زیتون', 'corn': 'کارن', 'canola': 'کینولا', 'sunflower': 'سورج مکھی',
    'mustard': 'سرسوں', 'soybean': 'سویا بین', 'vegetable': 'ویجی ٹیبل',
    'tea': 'چائے', 'coffee': 'کافی', 'instant': 'انسٹنٹ', 'beans': 'بیج',
    'ground': 'پسی ہوئی', 'pulse': 'دال', 'pulses': 'دالیں', 'daal': 'دال',
    'lentils': 'دالیں', 'moong': 'مونگ', 'mash': 'ماش', 'masoor': 'مسور',
    'chana': 'چنا', 'gram': 'چنا', 'kabli': 'قابلی', 'lobia': 'لوبیا',

    // --- SPICES & INGREDIENTS ---
    'masala': 'مصالحہ', 'spices': 'مصالحہ جات',
    'chilli': 'مرچ', 'chillies': 'مرچیں', 'whole': 'ثابت',
    'turmeric': 'ہلدی', 'haldi': 'ہلدی',
    'coriander': 'دھنیا', 'dhania': 'دھنیا',
    'cumin': 'زیرہ', 'zeera': 'زیرہ',
    'pepper': 'مرچ', 'clove': 'لونگ', 'cardamom': 'الائچی', 'cinnamon': 'دار چینی',
    'garlic': 'لہسن', 'ginger': 'ادرک', 'paste': 'پیسٹ',
    'onion': 'پیاز', 'fried': 'تلی ہوئی',
    'anise': 'بادیان', 'fenugreek': 'میتھی', 'fennel': 'سونف', 'ajwain': 'اجوائن',
    'chaat': 'چاٹ', 'tikka': 'تکہ', 'biryani': 'بریانی', 'pulao': 'پلاؤ',
    'qorma': 'قورمہ', 'nihari': 'نہاری', 'haleem': 'حلیم', 'karahi': 'کڑاہی',
    'achar': 'اچار', 'pickle': 'اچار', 'vinegar': 'سرکہ',
    'sauce': 'ساس', 'ketchup': 'کیچپ', 'mayonnaise': 'مایونیز',
    'soy': 'سویا', 'soya': 'سویا',

    // --- DAIRY & BAKERY ---
    'milk': 'دودھ', 'dairy': 'ڈیری', 'liquid': 'مائع', 'uht': 'یو ایچ ٹی',
    'yogurt': 'دہی', 'curd': 'دہی', 'lassi': 'لسی', 'raita': 'رائتہ',
    'butter': 'مکھن', 'margarine': 'مارجرین', 'cheese': 'چیز', 'slice': 'سلائس',
    'cheddar': 'چیڈر', 'mozzarella': 'موزریلا', 'whipping': 'وہپنگ',
    'bread': 'بریڈ', 'milky': 'ملکی', 'bran': 'بران',
    'bun': 'بن', 'burger': 'برگر', 'rusk': 'رسک', 'cake': 'کیک',
    'biscuit': 'بسکٹ', 'biscuits': 'بسکٹ', 'cookies': 'کوکیز', 'wafer': 'ویفر',
    'egg': 'انڈہ', 'eggs': 'انڈے', 'farm': 'فارم', 'desi': 'دیسی',

    // --- FRUITS & VEGETABLES ---
    'apple': 'سیب', 'banana': 'کیلا', 'mango': 'آم',
    'grapes': 'انگور', 'melon': 'خربوزہ', 'watermelon': 'تربوز',
    'peach': 'آڑو', 'apricot': 'خوبانی', 'pomegranate': 'انار',
    'guava': 'امرود', 'papaya': 'پپیتا', 'dates': 'کھجور', 'khajoor': 'کھجور',
    'strawberry': 'اسٹرابیری', 'berry': 'بیری',
    'potato': 'آلو', 'tomato': 'ٹماٹر', 'cucumber': 'کھیرا', 'carrot': 'گاجر',
    'spinach': 'پالک', 'peas': 'مٹر', 'cabbage': 'بند گوبھی',
    'cauliflower': 'پھول گوبھی', 'brinjal': 'بینگن', 'okra': 'بھنڈی', 'mint': 'پودینہ',

    // --- BEVERAGES ---
    'drink': 'ڈرنک', 'juice': 'جوس', 'nectar': 'نیکٹر', 'pulp': 'پلپ',
    'water': 'پانی', 'mineral': 'منرل', 'sparkling': 'اسپارکلنگ',
    'soda': 'سوڈا', 'cola': 'کولا', 'soft': 'سافٹ',
    'squash': 'اسکوائش', 'sharbat': 'شربت', 'syrup': 'شیرہ',

    // --- PERSONAL CARE & HOUSEHOLD ---
    'soap': 'صابن', 'bath': 'باتھ', 'shampoo': 'شیمپو', 'conditioner': 'کنڈیشنر',
    'mask': 'ماسک', 'hair': 'ہیئر', 'color': 'کلر', 'dye': 'ڈائی',
    'face': 'فیس', 'scrub': 'اسکرب', 'cleanser': 'کلینزر',
    'lotion': 'لوشن', 'moisturizer': 'موسچرائزر',
    'sunblock': 'سن بلاک', 'fairness': 'فیئرنس', 'whitening': 'وائٹننگ',
    'talcum': 'ٹेलकम', 'prickly': 'پرکلی', 'heat': 'ہیٹ',
    'perfume': 'پرفیوم', 'body': 'باڈی', 'deodorant': 'ڈیوڈرینٹ',
    'roll-on': 'رول آن', 'cologne': 'کولون',
    'toothpaste': 'ٹوتھ پیسٹ', 'toothbrush': 'ٹوتھ برش', 'mouthwash': 'ماؤتھ واش',
    'shave': 'شیو', 'foam': 'فوم', 'gel': 'جل', 'razor': 'ریزر', 'blade': 'بلیڈ',
    'sanitary': 'سینیٹری', 'napkin': 'نیپکن', 'pads': 'پیڈز', 'diaper': 'ڈائپر',
    'baby': 'بے بی', 'wipes': 'وائپس', 'tissue': 'ٹشو',
    'detergent': 'ڈیٹرجنٹ', 'washing': 'واشنگ',
    'surf': 'سرف', 'laundry': 'لانڈری', 'bleach': 'بلیچ', 'stain': 'داغ',
    'remover': 'ریمور', 'softener': 'سافٹنر',
    'dish': 'ڈش', 'scourer': 'کوچا', 'toilet': 'ٹوائلٹ', 'acid': 'تیزاب',
    'phenyl': 'فینائل', 'glass': 'گلاس', 'floor': 'فرش', 'surface': 'سرفیس',
    'insect': 'کیڑے', 'killer': 'مار', 'mosquito': 'مچھر',
    'coil': 'کوائل', 'mat': 'میٹ', 'air': 'ایئر', 'freshener': 'فریشنر',
    'match': 'ماچس', 'candle': 'موم بتی', 'bulb': 'بلب', 'cell': 'سیل',
    'battery': 'بیٹری', 'shoe': 'جوتا', 'polish': 'پالش',

    // --- ADJECTIVES & COLORS ---
    'purple': 'جامنی', 'grey': 'گری', 'silver': 'سلور', 'gold': 'گولڈ',
    'light': 'ہلکا', 'dark': 'گہرا',
    'hot': 'گرم', 'chilled': 'ٹھنڈا', 'spicy': 'چٹ پٹا', 'sweet': 'میٹھا',
    'salty': 'نمکین', 'sour': 'کھٹا', 'bitter': 'کڑوا',
    'fresh': 'تازہ', 'pure': 'خالص', 'natural': 'قدرتی', 'herbal': 'ہربل',
    'original': 'اصل', 'classic': 'کلاسک', 'regular': 'ریگولر',

    // --- BRANDS ---
    'nestle': 'نیسلے', 'coca': 'کوکا', 'pepsi': 'پیپسی',
    'sprite': 'سپرائٹ', 'fanta': 'فانٹا', 'dew': 'ڈیو', 'sting': 'سٹنگ',
    'gourmet': 'گورنمنٹ', 'shezan': 'شیزان', 'mitchells': 'مچلز',
    'national': 'نیشنل', 'shan': 'شان', 'mehran': 'مہران', 'tapal': 'ٹپال',
    'vital': 'وائٹل', 'lipton': 'لپٹن', 'supreme': 'سپریم', 'danedar': 'دانے دار',
    'mezan': 'میزان', 'sufi': 'صوفی', 'dalda': 'ڈالڈا', 'kisan': 'کسان',
    'habib': 'حبیب', 'tulip': 'ٹولپ', 'manpasand': 'من پسند',
    'lux': 'لکس', 'lifebuoy': 'لائف بوائے', 'dettol': 'ڈیٹول', 'safeguard': 'سیف گارڈ',
    'capri': 'کیپری', 'palmolive': 'پامولیو', 'tibbet': 'تبت', 'gai': 'گائے',
    'sunsilk': 'سن سلک', 'pantene': 'پینٹین', 'head': 'ہیڈ', 'shoulders': 'شولڈرز',
    'dove': 'ڈو', 'clear': 'کلیئر', 'bio': 'بائیو', 'amla': 'آملہ', 'vatika': 'واٹیکا',
    'colgate': 'کولگیٹ', 'close': 'کلوز', 'up': 'اپ', 'pepsodent': 'پیپسوڈنٹ',
    'sensodyne': 'سینسو ڈائن', 'doctor': 'ڈاکٹر', 'medicam': 'میڈیکم', 'forhans': 'فورہینز',
    'nexton': 'نیکسٹن', 'nivea': 'نیویا', 'ponds': 'پونڈز', 'fair': 'فیئر', 'lovely': 'لولی',
    'olay': 'اولے', 'care': 'کیئر', 'johnson': 'جانسن', 'english': 'انگلش',
    'lu': 'ایل یو', 'peak': 'پیک', 'freans': 'فرینز', 'bisconni': 'بسکونی',
    'sooper': 'سوپر', 'gala': 'گالا', 'rio': 'ریو', 'party': 'پارٹی',
    'candyland': 'کینڈی لینڈ', 'hilal': 'ہلال', 'mayfair': 'مے فیئر',
    'lays': 'لیز', 'kurkure': 'کرکرے', 'cheetos': 'چیٹوز', 'wavy': 'ویوی',
    
    // --- SPECIAL FIXES ---
    'kabab': 'کباب', 'lemongrass': 'لیمن گراس', 'vaseline': 'ویزلین',
    'macaroni': 'میکرونی', 'spaghetti': 'اسپیگٹی',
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

  transform(value: string): string {
    if (!value) return '';

    let output = value.toLowerCase().trim();

    // Step 1: Replace Phrases (e.g., 'Aloe Vera', 'Personal Care')
    Object.keys(this.phrases).forEach(phrase => {
      if (output.includes(phrase)) {
        output = output.replace(phrase, this.phrases[phrase]);
      }
    });

    // Step 2: Handle Numbers with Units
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

      // A. Check Dictionary
      if (this.dictionary[cleanWord]) return this.dictionary[cleanWord];

      // B. Check Plurals
      if (cleanWord.endsWith('s')) {
        const singular = cleanWord.slice(0, -1);
        if (this.dictionary[singular]) return this.dictionary[singular];
        if (cleanWord.endsWith('es')) {
           const singularES = cleanWord.slice(0, -2);
           if (this.dictionary[singularES]) return this.dictionary[singularES];
        }
      }

      // C. Fallback Transliteration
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
        } 
        else if (char === 'i' && i === 0) {
            result += 'ای';
        }
        else {
            result += this.charMap[char];
        }
      } else {
        result += char;
      }
    }
    return result;
  }
}