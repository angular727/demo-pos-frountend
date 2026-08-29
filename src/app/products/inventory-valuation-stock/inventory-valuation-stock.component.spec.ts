import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryValuationStockComponent } from './inventory-valuation-stock.component';

describe('InventoryValuationStockComponent', () => {
  let component: InventoryValuationStockComponent;
  let fixture: ComponentFixture<InventoryValuationStockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InventoryValuationStockComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventoryValuationStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
