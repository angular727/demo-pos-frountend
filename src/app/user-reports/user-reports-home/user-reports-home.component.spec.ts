import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserReportsHomeComponent } from './user-reports-home.component';

describe('UserReportsHomeComponent', () => {
  let component: UserReportsHomeComponent;
  let fixture: ComponentFixture<UserReportsHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserReportsHomeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserReportsHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
