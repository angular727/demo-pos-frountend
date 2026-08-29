import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalePurchaseDetailComponent } from './sale-purchase-detail.component';

describe('SalePurchaseDetailComponent', () => {
  let component: SalePurchaseDetailComponent;
  let fixture: ComponentFixture<SalePurchaseDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalePurchaseDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalePurchaseDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
