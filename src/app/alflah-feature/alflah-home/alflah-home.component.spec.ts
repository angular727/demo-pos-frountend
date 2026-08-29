import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlflahHomeComponent } from './alflah-home.component';

describe('AlflahHomeComponent', () => {
  let component: AlflahHomeComponent;
  let fixture: ComponentFixture<AlflahHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlflahHomeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlflahHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
