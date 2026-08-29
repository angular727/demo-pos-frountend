import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InactiveStaffComponent } from './inactive-staff.component';

describe('InactiveStaffComponent', () => {
  let component: InactiveStaffComponent;
  let fixture: ComponentFixture<InactiveStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InactiveStaffComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InactiveStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
