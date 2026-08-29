import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanckAccountsComponent } from './banck-accounts.component';

describe('BanckAccountsComponent', () => {
  let component: BanckAccountsComponent;
  let fixture: ComponentFixture<BanckAccountsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanckAccountsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanckAccountsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
