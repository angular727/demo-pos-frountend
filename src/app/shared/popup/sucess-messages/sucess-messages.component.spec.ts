import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SucessMessagesComponent } from './sucess-messages.component';

describe('SucessMessagesComponent', () => {
  let component: SucessMessagesComponent;
  let fixture: ComponentFixture<SucessMessagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SucessMessagesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SucessMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
