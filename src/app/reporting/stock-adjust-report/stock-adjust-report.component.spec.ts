import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAdjustReportComponent } from './stock-adjust-report.component';

describe('StockAdjustReportComponent', () => {
  let component: StockAdjustReportComponent;
  let fixture: ComponentFixture<StockAdjustReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockAdjustReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockAdjustReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
