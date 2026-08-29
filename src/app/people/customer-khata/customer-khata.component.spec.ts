import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerKhataComponent } from './customer-khata.component';

describe('CustomerKhataComponent', () => {
  let component: CustomerKhataComponent;
  let fixture: ComponentFixture<CustomerKhataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerKhataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerKhataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
