import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductPriceManagerComponent } from './product-price-manager.component';

describe('ProductPriceManagerComponent', () => {
  let component: ProductPriceManagerComponent;
  let fixture: ComponentFixture<ProductPriceManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductPriceManagerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductPriceManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
