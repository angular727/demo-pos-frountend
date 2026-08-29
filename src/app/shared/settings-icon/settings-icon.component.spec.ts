import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsIconComponent } from './settings-icon.component';

describe('SettingsComponent', () => {
  let component: SettingsIconComponent;
  let fixture: ComponentFixture<SettingsIconComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettingsIconComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettingsIconComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
