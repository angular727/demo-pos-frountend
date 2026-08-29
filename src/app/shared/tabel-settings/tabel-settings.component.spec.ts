import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabelSettingsComponent } from './tabel-settings.component';

describe('TabelSettingsComponent', () => {
  let component: TabelSettingsComponent;
  let fixture: ComponentFixture<TabelSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabelSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabelSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
