import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplaintNotFoundComponent } from './complaint-not-found.component';

describe('ComplaintNotFoundComponent', () => {
  let component: ComplaintNotFoundComponent;
  let fixture: ComponentFixture<ComplaintNotFoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComplaintNotFoundComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplaintNotFoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
