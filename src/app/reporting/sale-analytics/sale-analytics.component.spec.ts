import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleAnalyticsComponent } from './sale-analytics.component';

describe('SaleAnalyticsComponent', () => {
  let component: SaleAnalyticsComponent;
  let fixture: ComponentFixture<SaleAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaleAnalyticsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
