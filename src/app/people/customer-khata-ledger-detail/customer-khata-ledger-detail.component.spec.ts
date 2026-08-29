import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerKhataLedgerDetailComponent } from './customer-khata-ledger-detail.component';

describe('CustomerKhataLedgerDetailComponent', () => {
  let component: CustomerKhataLedgerDetailComponent;
  let fixture: ComponentFixture<CustomerKhataLedgerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerKhataLedgerDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerKhataLedgerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
