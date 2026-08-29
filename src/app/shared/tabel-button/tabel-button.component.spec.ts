import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabelButtonComponent } from './tabel-button.component';

describe('TabelButtonComponent', () => {
  let component: TabelButtonComponent;
  let fixture: ComponentFixture<TabelButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabelButtonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabelButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
