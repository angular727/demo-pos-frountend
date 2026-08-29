import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LazzyImageComponent } from './lazzy-image.component';

describe('LazzyImageComponent', () => {
  let component: LazzyImageComponent;
  let fixture: ComponentFixture<LazzyImageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LazzyImageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LazzyImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
