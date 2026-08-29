import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleReportDetailsComponent } from './sale-report-details.component';

describe('SaleReportDetailsComponent', () => {
  let component: SaleReportDetailsComponent;
  let fixture: ComponentFixture<SaleReportDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaleReportDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleReportDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
