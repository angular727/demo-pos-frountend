import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DayByDaySaleReportComponent } from './day-by-day-sale-report.component';

describe('DayByDaySaleReportComponent', () => {
  let component: DayByDaySaleReportComponent;
  let fixture: ComponentFixture<DayByDaySaleReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DayByDaySaleReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DayByDaySaleReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
