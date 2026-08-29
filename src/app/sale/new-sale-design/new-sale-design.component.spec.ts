import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSaleDesignComponent } from './new-sale-design.component';

describe('NewSaleDesignComponent', () => {
  let component: NewSaleDesignComponent;
  let fixture: ComponentFixture<NewSaleDesignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewSaleDesignComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewSaleDesignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
