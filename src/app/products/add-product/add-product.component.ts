





import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, map, Observable, of, Subject, takeUntil } from 'rxjs';
import { BarcodeService } from 'src/app/services/barcode.service/barcode.service';
import { ImgbbService } from 'src/app/services/ibbImg/imgbb.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { PAKINGTYPE } from 'src/app/shared/constant/packingType';

@Component({
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.scss'],
})
export class AddProductComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @ViewChild('barcodeInput') barcodeInput!: ElementRef;

  productForm!: FormGroup;
  @Input() data: any;
  @Input() options: any;
  @Input() message: any;

  editMode = false;
  categories: any[] = [];
  units: any[] = [];
  isSubmitting = false;
  imageLoading = false;

  packingType = PAKINGTYPE;
  generatedBarcode = '';

  constructor(
    private fb: FormBuilder,
    private barcodeService: BarcodeService,
    public ngbActiveModal: NgbActiveModal,
    private genericService: GenericService,
    private popupService: PopupService,
    private imgbbService: ImgbbService
  ) {}

  /* --------------------------- LIFECYCLE ------------------------------- */
  ngOnInit(): void {
    this.initForm();
    this.loadLookups();

    if (this.data) {
      this.editMode = true;
      const originalName = this.data.name;
      this.productForm.patchValue(this.data);
      this.generatedBarcode = this.data.barcode || '';

      this.productForm.get('name')?.valueChanges.subscribe((value) => {
        if (value !== originalName) {
          this.productForm.get('name')?.setValidators([Validators.required]);
          this.productForm
            .get('name')
            ?.setAsyncValidators([this.checkNameExists.bind(this)]);
        } else {
          this.productForm.get('name')?.clearValidators();
          this.productForm.get('name')?.clearAsyncValidators();
        }
        this.productForm
          .get('name')
          ?.updateValueAndValidity({ emitEvent: false });
      });
    }

    // === packType → unitPerpack validation ===
    this.productForm.get('packType')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        const unitCtrl = this.productForm.get('unitPerpack');
        if (value === 'none' || !value) {
          unitCtrl?.clearValidators();
        } else {
          unitCtrl?.setValidators([Validators.required]);
        }
        unitCtrl?.updateValueAndValidity();
      });

    // === categoryRef → subcategory validation ===
    this.productForm.get('categoryRef')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((cat) => {
        const subCtrl = this.productForm.get('subcategory');
        if (cat?.subcategories && cat.subcategories.length > 0) {
          subCtrl?.setValidators([Validators.required]);
        } else {
          subCtrl?.clearValidators();
        }
        subCtrl?.updateValueAndValidity();
      });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.barcodeInput?.nativeElement.focus(), 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* --------------------------- FORM SETUP ------------------------------ */
  private initForm(): void {
    this.productForm = this.fb.group({
      name: [
        '',
        {
          validators: this.editMode ? [] : [Validators.required],
          asyncValidators: this.editMode ? [] : [this.checkNameExists.bind(this)],
          updateOn: 'change',
        },
      ],
      optionalBarCode: [''], 
      barcode: [''],
      barcodeType: ['CODE128'],
      brand: ['', Validators.required],
      description: [''],
      packType: ['none', Validators.required],
      unitPerpack: [''], 
      limit: ['', Validators.required],
      variation: [''],
      images: [''], // ImgBB URL will be stored here
      crossSign: [false],
      categoryRef: [null, Validators.required],
      categoryName: [''], 
      subcategory: [''], 
      unit: ['', Validators.required],
      ProductsNameurdu: ['', Validators.required],
      status: ['active', Validators.required],
    });
  }

  private loadLookups(): void {
    this.getAllUnits();
    this.getAllCategories();
  }

  private getAllUnits(): void {
    this.genericService.getAll(apiType.unit).subscribe((data: any) => {
      if(data && data[0]) this.units = data[0].units;
    });
  }

  private getAllCategories(): void {
    this.genericService.getAll(apiType.category).subscribe({
      next: (data: any) => {
        this.categories = data;
        if (this.editMode && this.data?.categoryRef) {
          const selectedCat = this.categories.find(
            (cat: any) => cat._id === this.data.categoryRef
          );
          if (selectedCat) {
            this.productForm.patchValue({
              categoryRef: selectedCat,
              categoryName: selectedCat.name,
            });
          }
        }
      },
    });
  }

  /* --------------------------- BARCODE ------------------------------- */
  generateBarcode(): void {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const barcode = randomNum.toString();
    this.productForm.patchValue({ barcode: barcode });
    this.generatedBarcode = barcode; 
  }

  onBarcodeScanned(): void {
    const ctrl = this.productForm.get('barcode');
    const barcode = (ctrl?.value || '').trim();
    if (!barcode) return;
    this.generatedBarcode = barcode;
    this.playBeep();
    setTimeout(() => {
      ctrl?.setValue('');
      this.barcodeInput.nativeElement.focus();
    }, 100);
  }

  private playBeep(): void {
    const audio = new Audio('assets/beep.mp3');
    audio.play().catch(() => {});
  }

  /* --------------------------- CATEGORY -------------------------------- */
  onCategoryChange(event: any): void {
    this.productForm.get('categoryName')?.setValue(event?.name || '');
    this.productForm.get('subcategory')?.setValue(null);
  }

  /* --------------------------- IMAGE (ImgBB) --------------------------- */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.imageLoading = true;
      this.imgbbService.uploadImage(file).subscribe({
        next: (res: any) => {
          this.productForm.patchValue({ images: res.data.url });
          this.imageLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.imageLoading = false;
          alert("Image upload failed!");
        }
      });
    }
  }

  removeImage(): void {
    this.productForm.patchValue({ images: '' });
  }

  /* --------------------------- SUBMIT ---------------------------------- */
  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitAndUpdate();
  }

  private submitAndUpdate(): void {
    const payload = this.productForm.value;

    if (this.editMode) {
      this.genericService
        .updateById(apiType.product, payload, this.data._id)
        .subscribe({
          next: (data: any) => {
            this.ngbActiveModal.close({ update: true, data });
            this.popupService.openModal({ success: true }, 'Update Product Successfully');
          },
          error: (err) => {
            this.isSubmitting = false;
            console.error('Error:', err);
            alert('Invalid Data');
          },
        });
    } else {
      this.genericService.create(apiType.product, payload).subscribe({
        next: (data: any) => {
          this.ngbActiveModal.close(data);
          this.popupService.openModal({ success: true }, 'Add Product Successfully');
        },
        error: (err) => {
          this.isSubmitting = false;
          console.error('Error:', err);
          alert('Invalid Data');
        },
      });
    }
  }

  closeModal(): void {
    this.ngbActiveModal.dismiss('Cross Click');
  }

  /* --------------------------- VALIDATORS ------------------------------ */
  private checkNameExists(
    control: AbstractControl
  ): Promise<ValidationErrors | null> | Observable<ValidationErrors | null> {
    if (!control.value) return of(null);
    return this.genericService
      .checkIfExistWithQuery(apiType.product, { name: control.value })
      .pipe(
        debounceTime(300),
        map((exists) => (exists ? { nameExists: true } : null))
      );
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.productForm.get(field);
    return !!(ctrl && ctrl.hasError(error) && ctrl.touched);
  }

  /* --------------------------- PRINT ----------------------------------- */
  printBarcode() {
    const printContents = document.getElementById('barcodeToPrint')?.innerHTML;
    if (!printContents) return;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Barcode Label</title>
        <style>
          @page { size: 60mm 35mm; margin: 0mm; }
          * { margin: 0; padding: 0px; box-sizing: border-box; }
          html { width: 60mm; height: 35mm; overflow: hidden; }
          body { width: 60mm; height: 35mm; margin: 0; padding: 0; overflow: hidden; display: block; }
          .label { width: 60mm; height: 35mm; padding: 1mm 2mm; display: flex; flex-direction: column; justify-content: center; align-items: center; }
          .title { font-size: 10pt; font-weight: bold; margin-bottom: 1mm; text-align: center; }
          .barcode-container { width: 55mm; padding: 0mm ; display: flex; flex-direction: column; align-items: center; justify-content: center; }
          ngx-barcode { display: block !important; width: 100% !important; }
          ngx-barcode svg { width: 100% !important; height: auto !important; display: block; }
          ngx-barcode svg text { font-size: 14pt !important; font-weight: bold !important; font-family: Arial, sans-serif !important; }
        </style>
      </head>
      <body>
        <div class="label">
          <div class="title">${this.productForm.get('name')?.value}</div>
          <div class="barcode-container">${printContents}</div>
        </div>
        <script>
          window.onload = function() { setTimeout(() => { window.print(); }, 500); };
          window.onafterprint = () => window.close();
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
































// import {
//   AfterViewInit,
//   Component,
//   ElementRef,
//   Input,
//   OnDestroy,
//   OnInit,
//   ViewChild,
// } from '@angular/core';
// import {
//   AbstractControl,
//   FormBuilder,
//   FormGroup,
//   ValidationErrors,
//   Validators,
// } from '@angular/forms';
// import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
// import { catchError, concatMap, debounceTime, from, map, Observable, of, Subject, takeUntil, tap } from 'rxjs';
// import { BarcodeService } from 'src/app/services/barcode.service/barcode.service';
// import { ImgbbService } from 'src/app/services/ibbImg/imgbb.service';
// // import { UploadService } from 'src/app/services/upload-service/upload.service';
// import { GenericService } from 'src/app/services/utilities/generic.service';
// import { PopupService } from 'src/app/services/utilities/popup.service';
// import { apiType } from 'src/app/shared/constant/APIEndpoints';
// import { PAKINGTYPE } from 'src/app/shared/constant/packingType';

// @Component({
//   selector: 'app-add-product',
//   templateUrl: './add-product.component.html',
//   styleUrls: ['./add-product.component.scss'],
// })
// export class AddProductComponent implements OnInit, AfterViewInit, OnDestroy {
//   private destroy$ = new Subject<void>();

//   @ViewChild('barcodeInput') barcodeInput!: ElementRef;

//   productForm!: FormGroup;
//   @Input() data: any;
//   @Input() options: any;
//   @Input() message: any;

//   editMode = false;
//   categories: any[] = [];
//   units: any[] = [];
//   productImages: any[] = [];
//   isSubmitting = false;
//   imageLoading = false;
//   removeImagesArr: any[] = [];

//   packingType = PAKINGTYPE;
//   generatedBarcode = '';

//   constructor(
//     private fb: FormBuilder,
//     private barcodeService: BarcodeService,
//     // private uploadService: UploadService,
//     public ngbActiveModal: NgbActiveModal,
//     private genericService: GenericService,
//     private popupService: PopupService,
//     private imgbbService: ImgbbService,
//   ) {}

//   /* --------------------------- LIFECYCLE ------------------------------- */
//   ngOnInit(): void {
//     this.initForm();
//     this.loadLookups();

//     if (this.data) {
//       this.editMode = true;
//       const originalName = this.data.name;
//       this.productForm.patchValue(this.data);
//       this.productImages = this.data.images;

//       this.productForm.get('name')?.valueChanges.subscribe((value) => {
//         if (value !== originalName) {
//           this.productForm.get('name')?.setValidators([Validators.required]);
//           this.productForm
//             .get('name')
//             ?.setAsyncValidators([this.checkNameExists.bind(this)]);
//         } else {
//           this.productForm.get('name')?.clearValidators();
//           this.productForm.get('name')?.clearAsyncValidators();
//         }
//         this.productForm
//           .get('name')
//           ?.updateValueAndValidity({ emitEvent: false });
//       });
//     }

//     // === packType → unitPerpack validation ===
//     this.productForm.get('packType')?.valueChanges
//       .pipe(takeUntil(this.destroy$))
//       .subscribe((value) => {
//         const unitCtrl = this.productForm.get('unitPerpack');
//         if (value === 'none' || !value) {
//           unitCtrl?.clearValidators();
//         } else {
//           unitCtrl?.setValidators([Validators.required]);
//         }
//         unitCtrl?.updateValueAndValidity();
//       });

//     // Initial check
//     const initPack = this.productForm.get('packType')?.value;
//     if (initPack && initPack !== 'none') {
//       this.productForm.get('unitPerpack')?.setValidators([Validators.required]);
//     }

//     // === categoryRef → subcategory validation ===
//     this.productForm.get('categoryRef')?.valueChanges
//       .pipe(takeUntil(this.destroy$))
//       .subscribe((cat) => {
//         const subCtrl = this.productForm.get('subcategory');
//         if (cat?.subcategories && cat.subcategories.length > 0) {
//           subCtrl?.setValidators([Validators.required]);
//         } else {
//           subCtrl?.clearValidators();
//         }
//         subCtrl?.updateValueAndValidity();
//       });

//     // Initial check
//     const initCat = this.productForm.get('categoryRef')?.value;
//     if (initCat?.subcategories && initCat.subcategories.length > 0) {
//       this.productForm.get('subcategory')?.setValidators([Validators.required]);
//     }
//   }

//   ngAfterViewInit(): void {
//     setTimeout(() => this.barcodeInput?.nativeElement.focus(), 0);
//   }

//   ngOnDestroy(): void {
//     this.destroy$.next();
//     this.destroy$.complete();
//   }

//   /* --------------------------- FORM SETUP ------------------------------ */
//   private initForm(): void {
//     this.productForm = this.fb.group({
//       name: [
//         '',
//         {
//           validators: this.editMode ? [] : [Validators.required],
//           asyncValidators: this.editMode ? [] : [this.checkNameExists.bind(this)],
//           updateOn: 'change',
//         },
//       ],
//       optionalBarCode: [''], 
//       barcode: [''],
//       barcodeType: ['CODE128'],
//       brand: ['', Validators.required],
//       description: [''],
//       packType: ['none', Validators.required],
//       unitPerpack: [''], 
//       limit: ['', Validators.required],
//       variation: [''],
//       images: [''],
//       crossSign: [false],
//       categoryRef: [null, Validators.required],
//       categoryName: [''], 
//       subcategory: [''], 
//       unit: ['', Validators.required],
//       ProductsNameurdu: ['', Validators.required],
//       status: ['active', Validators.required],
//     });
//   }

//   private loadLookups(): void {
//     this.getAllUnits();
//     this.getAllCategories();
//   }

//   private getAllUnits(): void {
//     this.genericService.getAll(apiType.unit).subscribe((data: any) => {
//       this.units = data[0].units;
//     });
//   }

//   // private getAllCategories(): void {
//   //   this.genericService.getAll(apiType.category).subscribe({
//   //     next: (data: any) => (this.categories = data),
//   //   });
//   // }
// private getAllCategories(): void {
//   this.genericService.getAll(apiType.category).subscribe({
//     next: (data: any) => {
//       this.categories = data;

//       // ✅ if editing, find and patch the matching category object
//       if (this.editMode && this.data?.categoryRef) {
//         const selectedCat = this.categories.find(
//           (cat: any) => cat._id === this.data.categoryRef
//         );
//         if (selectedCat) {
//           this.productForm.patchValue({
//             categoryRef: selectedCat,
//             categoryName: selectedCat.name, // optional
//           });
//         }
//       }
//     },
//   });
// }

//   /* --------------------------- BARCODE ------------------------------- */
//   generateBarcode(): void {
//   // 1. 3 Number ka random logic (100-999)
//   const randomNum = Math.floor(100 + Math.random() * 900);
//   const barcode = randomNum.toString();
//   this.productForm.patchValue({ barcode: barcode });

//   this.generatedBarcode = barcode; 
// }
//   // generateBarcode(): void {
//   //   const type = this.productForm.get('barcodeType')?.value || 'CODE128';
//   //   let barcode = '';

//   //   switch (type) {
//   //     case 'EAN13':
//   //       barcode = this.barcodeService.generateEAN13();
//   //       break;
//   //     case 'CODE128':
//   //       barcode = this.barcodeService.generateCODE128();
//   //       break;
//   //     case 'UPCA':
//   //       barcode = this.barcodeService.generateUPCA();
//   //       break;
//   //   }

//   //   this.productForm.patchValue({ barcode });
//   //   this.generatedBarcode = barcode;
//   // }

//   onBarcodeScanned(): void {
//     const ctrl = this.productForm.get('barcode');
//     const barcode = (ctrl?.value || '').trim();
//     if (!barcode) return;

//     this.generatedBarcode = barcode;
//     this.playBeep();

//     setTimeout(() => {
//       ctrl?.setValue('');
//       this.barcodeInput.nativeElement.focus();
//     }, 100);
//   }

//   private playBeep(): void {
//     const audio = new Audio('assets/beep.mp3');
//     audio.play().catch(() => {});
//   }

//   /* --------------------------- CATEGORY -------------------------------- */
//   onCategoryChange(event: any): void {
//     this.productForm.get('categoryName')?.setValue(event?.name || '');
//     this.productForm.get('subcategory')?.setValue(null);
//     // categoryRef already set by ng-select
//   }

//   /* --------------------------- IMAGE ----------------------------------- */
//   onLoading(loading: boolean): void {
//     this.imageLoading = loading;
//   }

//   // onImageUpload(url: any): void {
//   //   this.productForm.patchValue({ images: url });
//   // }

//   onRemoveImage(removeObj: any): void {
//     this.removeImagesArr.push(removeObj);
//   }

//   // private removeImages(): void {
//   //   this.removeImagesArr.forEach((el) => {
//   //     this.uploadService.deleteImageFromStorage(el.url).subscribe({
//   //       next: () => {},
//   //       error: (err) => console.error('Delete image error:', err),
//   //     });
//   //   });
//   // }

//   /* --------------------------- SUBMIT ---------------------------------- */
//   onSubmit(): void {
//     if (this.productForm.valid && this.removeImagesArr.length === 0) {
//       this.isSubmitting = true;
//       this.submitAndUpdate();
//     } else if (this.removeImagesArr.length > 0) {
//       // this.removeImages();
//       this.submitAndUpdate();
//     }
//   }

//   // private submitAndUpdate(): void {
//   //   const payload = this.productForm.value;

//   //   if (this.editMode) {
//   //     this.genericService
//   //       .updateById(apiType.product, payload, this.data._id)
//   //       .subscribe({
//   //         next: (data: any) => {
//   //           this.ngbActiveModal.close({ update: true, data });
//   //           this.popupService.openModal(
//   //             { success: true },
//   //             'Update Product Successfully'
//   //           );
//   //           this.resetForm();
//   //         },
//   //         error: () =>
//   //           this.popupService.openModal({ error: true }, 'Invalid Data'),
//   //       });
//   //   } else {
//   //     this.genericService.create(apiType.product, payload).subscribe({
//   //       next: (data: any) => {
//   //         this.ngbActiveModal.close(data);
//   //         this.popupService.openModal(
//   //           { success: true },
//   //           'Add Product Successfully'
//   //         );
//   //         this.resetForm();
//   //       },
//   //       error: () =>
//   //         this.popupService.openModal({ error: true }, 'Invalid Data'),
//   //     });
//   //   }
//   // }\
//   private submitAndUpdate(): void {
//   const payload = this.productForm.value;

//   if (this.editMode) {
//     this.genericService
//       .updateById(apiType.product, payload, this.data._id)
//       .subscribe({
//         next: (data: any) => {
//           this.ngbActiveModal.close({ update: true, data });
//           this.popupService.openModal(
//             { success: true },
//             'Update Product Successfully'
//           );
//           this.resetForm();
//         },
//         error: (err) => {
//           console.error('Error:', err);
//           alert('Invalid Data'); // ❌ बस alert दिखेगा
//         },
//       });
//   } else {
//     this.genericService.create(apiType.product, payload).subscribe({
//       next: (data: any) => {
//         this.ngbActiveModal.close(data);
//         this.popupService.openModal(
//           { success: true },
//           'Add Product Successfully'
//         );
//         this.resetForm();
//       },
//       error: (err) => {
//         console.error('Error:', err);
//         alert('Invalid Data'); // ❌ बस alert दिखेगा
//       },
//     });
//   }
// }


//   private resetForm(): void {
//     this.productForm.reset({ barcodeType: 'CODE128' });
//     this.isSubmitting = false;
//   }

//   closeModal(): void {
//     this.ngbActiveModal.dismiss('Cross Click');
//   }

//   /* --------------------------- VALIDATORS ------------------------------ */
//   private checkNameExists(
//     control: AbstractControl
//   ): Promise<ValidationErrors | null> | Observable<ValidationErrors | null> {
//     if (!control.value) return of(null);

//     return this.genericService
//       .checkIfExistWithQuery(apiType.product, { name: control.value })
//       .pipe(
//         debounceTime(300),
//         map((exists) => (exists ? { nameExists: true } : null))
//       );
//   }

//   hasError(field: string, error: string): boolean {
//     const ctrl = this.productForm.get(field);
//     return !!(ctrl && ctrl.hasError(error) && ctrl.touched);
//   }















// printBarcode() {
//   const printContents = document.getElementById('barcodeToPrint')?.innerHTML;
//   if (!printContents) return;

//   const printWindow = window.open('', '_blank', 'width=400,height=600');
//   if (!printWindow) return;

//   printWindow.document.write(`
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="utf-8">
//       <title>Barcode Label</title>
//       <style>
//         @page { 
//           size: 60mm 35mm;
//           margin: 0mm;
//         }
//         * { 
//           margin: 0;
//           padding: 0px;
//           box-sizing: border-box;
//         }
//         html { 
//           width: 60mm;
//           height: 35mm;
//           overflow: hidden;
//         }
//         body { 
//           width: 60mm;
//           height: 35mm;
//           margin: 0;
//           padding: 0;
//           overflow: hidden;
//           display: block;
//         }
//         .label {
//           width: 60mm;
//           height: 35mm;
//           padding: 1mm 2mm;
//           display: flex;
//           flex-direction: column;
//           justify-content: center;
//           align-items: center;
//         }
//         .title {
//           font-size: 10pt;
//           font-weight: bold;
//           margin-bottom: 1mm;
//           text-align: center;
//         }
//         .barcode-container {
//           width: 55mm;
//           padding: 0mm ;
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//         }
//         ngx-barcode {
//           display: block !important;
//           width: 100% !important;
//         }
//         ngx-barcode svg {
//           width: 100% !important;
//           height: auto !important;
//           display: block;
//         }
//         ngx-barcode svg text {
//           font-size: 14pt !important;
//           font-weight: bold !important;
//           font-family: Arial, sans-serif !important;
//         }
//       </style>
//     </head>
//     <body><div class="label"><div class="title">${this.productForm.get('name')?.value}</div><div class="barcode-container">${printContents}</div></div><script>window.onload = function() { setTimeout(() => { window.print(); }, 500); }; window.onafterprint = () => window.close();</script></body>
//     </html>
//   `);

//   printWindow.document.close();
// }















//  onFileSelected(event: any) {
//     const file = event.target.files[0];
//     if (file) {
//       this.imageLoading = true;
//       this.imgbbService.uploadImage(file).subscribe({
//         next: (res: any) => {
//           // ImgBB ka direct link form mein save karein
//           this.productForm.patchValue({ images: res.data.url });
//           this.imageLoading = false;
//         },
//         error: (err) => {
//           this.imageLoading = false;
//           alert("Upload failed!");
//         }
//       });
//     }
//   }

//   // Submit ko simple kar dein
// //   onSubmit(): void {
// //     if (this.productForm.valid) {
// //       this.isSubmitting = true;
// //       const payload = this.productForm.value;

// //       if (this.editMode) {
// //         this.genericService.updateById(apiType.product, payload, this.data._id).subscribe({
// //           next: (data: any) => {
// //             this.ngbActiveModal.close({ update: true, data });
// //             this.popupService.openModal({ success: true }, 'Updated!');
// //           },
// //           error: () => { this.isSubmitting = false; }
// //         });
// //       } else {
// //         this.genericService.create(apiType.product, payload).subscribe({
// //           next: (data: any) => {
// //             this.ngbActiveModal.close(data);
// //             this.popupService.openModal({ success: true }, 'Added!');
// //           },
// //           error: () => { this.isSubmitting = false; }
// //         });
// //       }
// //     }
// //   }
// // }

// }