import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductProfitDetailComponent } from './product-profit-detail.component';

describe('ProductProfitDetailComponent', () => {
  let component: ProductProfitDetailComponent;
  let fixture: ComponentFixture<ProductProfitDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductProfitDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductProfitDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
