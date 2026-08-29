import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoductProfitComponent } from './poduct-profit.component';

describe('PoductProfitComponent', () => {
  let component: PoductProfitComponent;
  let fixture: ComponentFixture<PoductProfitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoductProfitComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoductProfitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
