import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlineOrderDoneComponent } from './online-order-done.component';

describe('OnlineOrderDoneComponent', () => {
  let component: OnlineOrderDoneComponent;
  let fixture: ComponentFixture<OnlineOrderDoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OnlineOrderDoneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnlineOrderDoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
