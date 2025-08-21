import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomPaymentPlanComponent } from './custom-payment-plan.component';

describe('CustomPaymentPlanComponent', () => {
  let component: CustomPaymentPlanComponent;
  let fixture: ComponentFixture<CustomPaymentPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomPaymentPlanComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomPaymentPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
