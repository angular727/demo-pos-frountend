import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesmanLedgerDetailComponent } from './salesman-ledger-detail.component';

describe('SalesmanLedgerDetailComponent', () => {
  let component: SalesmanLedgerDetailComponent;
  let fixture: ComponentFixture<SalesmanLedgerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesmanLedgerDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesmanLedgerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
