import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleReportTodayComponent } from './sale-report-today.component';

describe('SaleReportTodayComponent', () => {
  let component: SaleReportTodayComponent;
  let fixture: ComponentFixture<SaleReportTodayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaleReportTodayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleReportTodayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
