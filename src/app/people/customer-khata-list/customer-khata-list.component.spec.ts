import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerKhataListComponent } from './customer-khata-list.component';

describe('CustomerKhataListComponent', () => {
  let component: CustomerKhataListComponent;
  let fixture: ComponentFixture<CustomerKhataListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerKhataListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerKhataListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
