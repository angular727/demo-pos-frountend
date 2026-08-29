import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfflineDataSyncComponent } from './offline-data-sync.component';

describe('OfflineDataSyncComponent', () => {
  let component: OfflineDataSyncComponent;
  let fixture: ComponentFixture<OfflineDataSyncComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OfflineDataSyncComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OfflineDataSyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
