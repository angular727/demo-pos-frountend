import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPurchaseInvoiceImagesComponent } from './add-purchase-invoice-images.component';

describe('AddPurchaseInvoiceImagesComponent', () => {
  let component: AddPurchaseInvoiceImagesComponent;
  let fixture: ComponentFixture<AddPurchaseInvoiceImagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddPurchaseInvoiceImagesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddPurchaseInvoiceImagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
