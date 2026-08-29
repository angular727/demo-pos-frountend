import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LazzyLoaderComponent } from './lazzy-loader.component';

describe('LazzyLoaderComponent', () => {
  let component: LazzyLoaderComponent;
  let fixture: ComponentFixture<LazzyLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LazzyLoaderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LazzyLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
