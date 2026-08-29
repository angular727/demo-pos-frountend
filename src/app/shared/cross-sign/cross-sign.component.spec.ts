import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrossSignComponent } from './cross-sign.component';

describe('CrossSignComponent', () => {
  let component: CrossSignComponent;
  let fixture: ComponentFixture<CrossSignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CrossSignComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CrossSignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
