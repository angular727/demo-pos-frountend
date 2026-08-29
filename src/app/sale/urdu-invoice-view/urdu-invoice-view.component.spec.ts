import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UrduInvoiceViewComponent } from './urdu-invoice-view.component';

describe('UrduInvoiceViewComponent', () => {
  let component: UrduInvoiceViewComponent;
  let fixture: ComponentFixture<UrduInvoiceViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UrduInvoiceViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UrduInvoiceViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
