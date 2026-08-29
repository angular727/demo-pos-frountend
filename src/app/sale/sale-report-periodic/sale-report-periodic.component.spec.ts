import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleReportPeriodicComponent } from './sale-report-periodic.component';

describe('SaleReportPeriodicComponent', () => {
  let component: SaleReportPeriodicComponent;
  let fixture: ComponentFixture<SaleReportPeriodicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaleReportPeriodicComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleReportPeriodicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
