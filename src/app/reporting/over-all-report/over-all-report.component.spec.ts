import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OverAllReportComponent } from './over-all-report.component';

describe('OverAllReportComponent', () => {
  let component: OverAllReportComponent;
  let fixture: ComponentFixture<OverAllReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OverAllReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OverAllReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
