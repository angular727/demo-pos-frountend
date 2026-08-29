import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyCashComponent } from './daily-cash.component';

describe('DailyCashComponent', () => {
  let component: DailyCashComponent;
  let fixture: ComponentFixture<DailyCashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyCashComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyCashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
