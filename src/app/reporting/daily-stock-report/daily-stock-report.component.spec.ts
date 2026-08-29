import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyStockReportComponent } from './daily-stock-report.component';

describe('DailyStockReportComponent', () => {
  let component: DailyStockReportComponent;
  let fixture: ComponentFixture<DailyStockReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyStockReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyStockReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
