import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentLedgerDetailComponent } from './payment-ledger-detail.component';

describe('PaymentLedgerDetailComponent', () => {
  let component: PaymentLedgerDetailComponent;
  let fixture: ComponentFixture<PaymentLedgerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaymentLedgerDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentLedgerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
