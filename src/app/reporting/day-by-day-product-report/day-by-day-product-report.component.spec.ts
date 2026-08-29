import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DayByDayProductReportComponent } from './day-by-day-product-report.component';

describe('DayByDayProductReportComponent', () => {
  let component: DayByDayProductReportComponent;
  let fixture: ComponentFixture<DayByDayProductReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DayByDayProductReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DayByDayProductReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
