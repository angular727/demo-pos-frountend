import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarChartProfitComponent } from './bar-chart-profit.component';

describe('BarChartProfitComponent', () => {
  let component: BarChartProfitComponent;
  let fixture: ComponentFixture<BarChartProfitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BarChartProfitComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BarChartProfitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
