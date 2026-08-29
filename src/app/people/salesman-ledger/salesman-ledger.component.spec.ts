import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesmanLedgerComponent } from './salesman-ledger.component';

describe('SalesmanLedgerComponent', () => {
  let component: SalesmanLedgerComponent;
  let fixture: ComponentFixture<SalesmanLedgerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesmanLedgerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesmanLedgerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
