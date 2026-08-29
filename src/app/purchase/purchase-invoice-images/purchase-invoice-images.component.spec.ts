import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseInvoiceImagesComponent } from './purchase-invoice-images.component';

describe('PurchaseInvoiceImagesComponent', () => {
  let component: PurchaseInvoiceImagesComponent;
  let fixture: ComponentFixture<PurchaseInvoiceImagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseInvoiceImagesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseInvoiceImagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
