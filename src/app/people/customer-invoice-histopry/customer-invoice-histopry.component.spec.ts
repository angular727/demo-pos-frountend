import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerInvoiceHistopryComponent } from './customer-invoice-histopry.component';

describe('CustomerInvoiceHistopryComponent', () => {
  let component: CustomerInvoiceHistopryComponent;
  let fixture: ComponentFixture<CustomerInvoiceHistopryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerInvoiceHistopryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerInvoiceHistopryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
