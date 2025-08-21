import { Component } from '@angular/core';
import { PaymentPlanService } from '../../services/payment-plan.service';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-custom-payment-plan',
  templateUrl: './custom-payment-plan.component.html',
  styleUrl: './custom-payment-plan.component.css'
})
export class CustomPaymentPlanComponent {
 customDetails: any;
  totalAmount: number = 0;
  customPlanForm!: FormGroup;
  warningMessage: string = '';
  submitted = false;

    constructor(
    private paymentPlanService: PaymentPlanService,
    private fb: FormBuilder
  ) {}


   ngOnInit(): void {
    const storedDetails = this.paymentPlanService.getCustomPaymentPlanDetails();
    if (storedDetails) {
      this.customDetails = storedDetails;
      this.totalAmount = storedDetails.salesPrice;
      this.initForm();
    } else {
      console.error('No custom payment plan details found');
    }
  }


   initForm(): void {
    this.customPlanForm = this.fb.group({
      plans: this.fb.array([
        this.createInstallmentGroup()
      ])
    });
  }
    get plans(): FormArray {
    return this.customPlanForm.get('plans') as FormArray;
  }

  createInstallmentGroup(): FormGroup {
    return this.fb.group({
      date: ['', Validators.required],
      percentage: [0, [Validators.required, Validators.min(0.1)]]
    });
  }

  addInstallment(): void {
    this.plans.push(this.createInstallmentGroup());
  }


    removeInstallment(index: number): void {
    if (this.plans.length > 1) {
      this.plans.removeAt(index);
    }
  }

  get totalPercentage(): number {
    return this.plans.controls.reduce((sum, ctrl) => sum + ctrl.value.percentage, 0);
  }

  getInstallmentAmount(percent: number): number {
    return (percent / 100) * this.totalAmount;
  }


    printPage(): void {
    this.submitted = true;
    if (this.totalPercentage !== 100) {
      this.warningMessage = 'Total percentage must be exactly 100%.';
      return;
    }
    this.warningMessage = '';
    setTimeout(() => {
      window.print();
    }, 100); // short delay to let the DOM update
  }

}
