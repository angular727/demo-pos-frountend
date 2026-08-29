import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodayAttendenceComponent } from './today-attendence.component';

describe('TodayAttendenceComponent', () => {
  let component: TodayAttendenceComponent;
  let fixture: ComponentFixture<TodayAttendenceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TodayAttendenceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TodayAttendenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
