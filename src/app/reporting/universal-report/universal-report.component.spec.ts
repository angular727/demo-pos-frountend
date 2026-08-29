import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UniversalReportComponent } from './universal-report.component';

describe('UniversalReportComponent', () => {
  let component: UniversalReportComponent;
  let fixture: ComponentFixture<UniversalReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UniversalReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UniversalReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
