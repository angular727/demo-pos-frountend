import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerLedgerDetailComponent } from './customer-ledger-detail.component';

describe('CustomerLedgerDetailComponent', () => {
  let component: CustomerLedgerDetailComponent;
  let fixture: ComponentFixture<CustomerLedgerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerLedgerDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerLedgerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
