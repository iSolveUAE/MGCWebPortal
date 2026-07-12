import { Component, OnInit, AfterViewInit } from '@angular/core';
import { PaymentPlanService } from '../../services/payment-plan.service';

import { ProjectService } from '../../services/project-inventory.service';
import { ActivatedRoute } from '@angular/router';
import { ConfigService } from '../../services/config.service';

import { PdfService } from '../../services/pdf.service';

@Component({
  selector: 'app-payment-plan',
  templateUrl: './payment-plan.component.html',
  styleUrls: ['./payment-plan.component.css']
})
export class PaymentPlanComponent implements OnInit {

  serialNo?: string;
  sNo?: number;
  srno?: string;
  financialYear?: string;
  installmentPlans: any[] = [];
  isLoading: boolean = true;
  hasError: boolean = false;
  imageSrc: string="";
  includeFloorPlan: boolean = true;
  installmentDates: Date[] = [];
  startDate: Date = new Date('2024-10-05');
  baseUrl: string;
  data: any;

  isCustom: string;
  customizePrint: boolean = true;
  customInstallmentCount: number = 4;
  customInstallments: any[] = [];

  totalError: boolean = false;
  salesPrice: number = 0;


  constructor(private pdfService: PdfService, private projectService: ProjectService, private route: ActivatedRoute, private paymentPlanService: PaymentPlanService, private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();
    this.isCustom = localStorage.getItem('isCustom') || '';
    this.data = {};
    this.data.Area = 0;
    this.data.Areavalue = 0;
    this.data.Discount = 0;
    this.data.DPInstallment = 0;
    this.data.MonthlyInstallment = 0;
    this.data.DPType = "1";
    this.data.DPValue = 0;
    this.data.InstallmentType = "";
    this.data.InstallmentValue = 0;
    this.data.PossessionMonth = 0;
    this.data.BallonPaymentMode = "";
    this.data.PlanType = "1";
    this.data.BeforePossessionMonth = 0;
    this.data.GrossValue = 0;
    this.data.StartingDate = new Date().toISOString().split('T')[0];
    this.data.FirstDP = 0;
    this.data.SecondDP = 0;
    this.data.ThirdDP = 0;
  }
calculateTotalDP() {
  let totalDP = 0;
  totalDP += Number(this.data.FirstDP) || 0;
  totalDP += Number(this.data.SecondDP) || 0;
  totalDP += Number(this.data.ThirdDP) || 0;

  console.log('calculateTotalDP ran, totalDP =', totalDP, 'this.data:', this.data);
  this.data.DPValue = totalDP;
}
  onDPInstallmentChange() {
  const count = +this.data.DPInstallment;
  if (count < 2) this.data.SecondDP = null;
  if (count < 3) this.data.ThirdDP = null;
  this.calculateTotalDP();
}
  generatePDF() {
    
    this.pdfService.generatePaymentPlanPDF(
      this.data,
      this.installmentPlans,
      this.customInstallments,
      this.imageSrc
    );
  }

 async ngOnInit() {

    if (this.isCustom === 'custom') {
      this.initializeCustomPlan();
    }



    const details = await this.paymentPlanService.getPaymentPlanDetails();
    this.serialNo = details.projectSerialNo;
    this.sNo = details.sNo;
    this.srno = details.srno;
    this.financialYear = details.financialYear;
    
    // Validate and proceed to fetch installment plans
    if (this.serialNo) {
      this.getInstallmentPlans();
      
    } else {
      console.error('No serial number found');
      this.isLoading = false;
      this.hasError = true;
    }
  }
  generateNormalPlan() {
    console.log("plandata", this.installmentPlans);
    this.customInstallments = [];
    let accumalatedPercentage = 0;
    let i = 0;
    this.installmentPlans.forEach((e: any) => {
      let netvalue = this.data.Areavalue.toString().replace(/,/g, '');
      let value = 0;
      let percentage = Number(e.due.toString().replace(/%/g, ''));
      accumalatedPercentage += percentage;
      value = percentage * netvalue / 100;
      this.customInstallments.push({
        description: e.description,
        dueDate: this.calculateFutureDate(i),
        actualpercentage: percentage,
        percentage: accumalatedPercentage,
        amount: value
      })
      i++;
    });
  }
  initializeCustomPlan() {
    // // Initialize with default installments
    // const equalAmount = Math.floor(this.salesPrice / this.customInstallmentCount);
    // const remainder = this.salesPrice % this.customInstallmentCount;

    // this.customInstallments = Array(this.customInstallmentCount).fill(0).map((_, i) => ({
    //   amount: i === this.customInstallmentCount - 1 ? equalAmount + remainder : equalAmount,
    //   dueDate: this.calculateFutureDate(i + 1),
    //   percentage: 0
    // }));

    // this.calculatePercentages();
  }


  calculateFutureDate(months: number): string {

    const date = new Date(this.data.StartingDate);
    date.setMonth(date.getMonth() + months);
    return date.toISOString().split('T')[0];
  }

  async addDPInstallment() {
    this.customInstallments = [];
    if (this.data.DPInstallment > 0) {
      for (let i = 0; i < this.data.DPInstallment; i++) {
        let description = "";
        let value = 0;
        let dppecentange = 0;

        if (this.data.DPType == "1") {
          dppecentange = this.data.DPValue / this.data.DPInstallment;
          value = this.data.Areavalue * dppecentange / 100;
        }
        else if (this.data.DPType == "2") {
          value = this.data.DPValue / this.data.DPInstallment;
          dppecentange = value / this.data.Areavalue * 100;
        }
        if (i == 0) {
          description = "Booking";
          dppecentange = this.data.FirstDP;
        }
        if (i == 1 && this.data.DPInstallment == 2) {
          description = "Confirmation";
          dppecentange = this.data.SecondDP;
        }
        if (i == 1 && this.data.DPInstallment == 3) {
          description = "Allocation";
          dppecentange = this.data.SecondDP;
        }
        if (i == 2 && this.data.DPInstallment == 3) {
          description = "Confirmation";
          dppecentange = this.data.ThirdDP;
        }

        this.customInstallments.push({
          dueDate: this.calculateFutureDate(i),
          description: description,
          percentage: i > 0 ? this.customInstallments[i - 1].percentage + dppecentange : dppecentange,
          actualpercentage: dppecentange,
          amount: value,


        });
      }
    }
  }
  async addInstallments() {

    if (this.data.PlanType == "2" && (this.data.DPInstallment == null || this.data.MonthlyInstallment == null || this.data.DPInstallment == 0 || this.data.MonthlyInstallment == 0 || this.data.DPValue == null || this.data.DPValue == 0 || this.data.InstallmentValue == null || this.data.InstallmentValue == 0 || this.data.PossessionMonth == null || this.data.PossessionMonth == 0 || this.data.BeforePossessionMonth == null || this.data.BeforePossessionMonth == 0 || this.data.BallonPaymentMode == null || this.data.BallonPaymentMode == '')) {
      alert('Please enter valid installment details');
      return;

    }
    if (this.data.PlanType == "1" && (this.data.DPInstallment == null || this.data.MonthlyInstallment == null || this.data.DPInstallment == 0 || this.data.MonthlyInstallment == 0 || this.data.DPValue == null || this.data.DPValue == 0)) {
      alert('Please enter valid installment details');
      return;

    }

    await this.addDPInstallment();
    if (this.data.PlanType == "1") {
      if (this.data.MonthlyInstallment > 0) {
        let installments = this.data.MonthlyInstallment - this.data.DPInstallment;
        for (let i = 0; i < installments; i++) {
          let value = 0;
          let dppecentange = 0;

          if (this.data.DPType == "1") {
            dppecentange = (100 - this.data.DPValue) / installments;
            value = this.data.Areavalue * dppecentange / 100;
          }
          else if (this.data.DPType == "2") {
            value = (this.data.Areavalue - this.data.DPValue) / installments;
            dppecentange = value / this.data.Areavalue * 100;
          }
          if (this.data.PossessionMonth == this.customInstallments.length + 1) {
            if (this.customInstallments[this.customInstallments.length - 1].percentage != 70) {

            }
          }
          this.customInstallments.push({
            amount: value,
            dueDate: this.calculateFutureDate(this.customInstallments.length),
            percentage: this.customInstallments[this.customInstallments.length - 1].percentage + dppecentange,
            description: "Installment " + (i + 1),
            actualpercentage: dppecentange,
          });
        }
        //    for (let i = 1; i < this.customInstallments.length; i++) {
        //    let value=0;
        //   let dppecentange=0;

        //   if(this.data.PossessionMonth==i){
        //     if(this.customInstallments[i].percentage!=70){
        //      let diff=70 - this.customInstallments[i].percentage;
        //      if(diff>0){
        //       if(this.data.BallonPaymentMode=="1"){
        //         let percentage=((this.data.PossessionMonth-this.data.DPInstallment)/4).toFixed(0);
        //         let ballonvalue=this.data.Areavalue*(parseFloat(percentage))/100;
        //       }
        //      } 
        //     }
        //   }

        // }


        // Assume customInstallments is already filled by your FIRST LOOP
        // This code starts AFTER that loop

        // for (let i = 0; i < this.customInstallments.length; i++) {

        //   if (this.data.PossessionMonth === i + 1) {
        //     
        //     const currentPercentage = this.customInstallments[i].percentage;
        //     const diffTo70 = this.data.BeforePossessionMonth - currentPercentage;

        //     /* ---------- 70% DISTRIBUTION (BEFORE / AT POSSESSION) ---------- */

        //     if (diffTo70 > 0 && this.data.BallonPaymentMode === "1") {

        //       const remainingMonths =
        //         this.data.PossessionMonth - this.data.DPInstallment;

        //       const quarters = Math.floor(remainingMonths / 3);
        //       const perQuarterPercentage = diffTo70 / quarters;

        //       const perQuarterAmount =
        //         (this.data.Areavalue * perQuarterPercentage) / 100;

        //       let quarterIndex = 0;

        //       for (
        //         let j = this.data.DPInstallment + 2;
        //         j <= this.data.PossessionMonth && quarterIndex < quarters;
        //         j += 3
        //       ) {
        //         this.customInstallments[j].amount += perQuarterAmount;
        //         this.customInstallments[j].percentage += perQuarterPercentage;
        //         this.customInstallments[j].actualpercentage += perQuarterPercentage;
        //         quarterIndex++;
        //       }
        //       /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

        //       const afterPossession =
        //         (this.customInstallments.length) - this.data.PossessionMonth;

        //       if (afterPossession > 0) {

        //         const perInstallmentPercentage = (100 - this.data.BeforePossessionMonth) / afterPossession;
        //         const perInstallmentAmount =
        //           (this.data.Areavalue * perInstallmentPercentage) / 100;

        //         for (
        //           let k = this.data.PossessionMonth;
        //           k < this.customInstallments.length;
        //           k++
        //         ) {
        //           this.customInstallments[k].amount = perInstallmentAmount;
        //           this.customInstallments[k].percentage = perInstallmentPercentage;
        //           this.customInstallments[k].actualpercentage = perInstallmentPercentage;
        //         }
        //       }
        //     }
        //     if (diffTo70 > 0 && this.data.BallonPaymentMode === "2") {

        //       const remainingMonths =
        //         this.data.PossessionMonth - this.data.DPInstallment;

        //       const quarters = Math.floor(remainingMonths / 6);
        //       const perQuarterPercentage = diffTo70 / quarters;

        //       const perQuarterAmount =
        //         (this.data.Areavalue * perQuarterPercentage) / 100;

        //       let quarterIndex = 0;

        //       for (
        //         let j = this.data.DPInstallment + 5;
        //         j <= this.data.PossessionMonth && quarterIndex < quarters;
        //         j += 6
        //       ) {
        //         this.customInstallments[j].amount += perQuarterAmount;
        //         this.customInstallments[j].percentage += perQuarterPercentage;
        //         this.customInstallments[j].actualpercentage = perQuarterPercentage;

        //         quarterIndex++;
        //       }

        //       /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

        //       const afterPossession =
        //         (this.customInstallments.length) - this.data.PossessionMonth;

        //       if (afterPossession > 0) {

        //         const perInstallmentPercentage = 30 / afterPossession;
        //         const perInstallmentAmount =
        //           (this.data.Areavalue * perInstallmentPercentage) / 100;

        //         for (
        //           let k = this.data.PossessionMonth;
        //           k < this.customInstallments.length;
        //           k++
        //         ) {
        //           this.customInstallments[k].amount = perInstallmentAmount;
        //           this.customInstallments[k].percentage = perInstallmentPercentage;
        //           this.customInstallments[k].actualpercentage = perInstallmentPercentage;
        //         }
        //       }
        //     }

        //     if (diffTo70 > 0 && this.data.BallonPaymentMode === "3") {

        //       const remainingMonths =
        //         this.data.PossessionMonth - this.data.DPInstallment;

        //       const quarters = Math.floor(remainingMonths / 12);
        //       const perQuarterPercentage = diffTo70 / quarters;

        //       const perQuarterAmount =
        //         (this.data.Areavalue * perQuarterPercentage) / 100;

        //       let quarterIndex = 0;

        //       for (
        //         let j = this.data.DPInstallment + 11;
        //         j <= this.data.PossessionMonth && quarterIndex < quarters;
        //         j += 12
        //       ) {
        //         this.customInstallments[j].amount += perQuarterAmount;
        //         this.customInstallments[j].percentage += perQuarterPercentage;
        //         this.customInstallments[j].actualpercentage = perQuarterPercentage;

        //         quarterIndex++;
        //       }

        //       /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

        //       const afterPossession =
        //         (this.customInstallments.length) - this.data.PossessionMonth;

        //       if (afterPossession > 0) {

        //         const perInstallmentPercentage = 30 / afterPossession;
        //         const perInstallmentAmount =
        //           (this.data.Areavalue * perInstallmentPercentage) / 100;

        //         for (
        //           let k = this.data.PossessionMonth;
        //           k < this.customInstallments.length;
        //           k++
        //         ) {
        //           this.customInstallments[k].amount = perInstallmentAmount;
        //           this.customInstallments[k].percentage = perInstallmentPercentage;
        //           this.customInstallments[k].actualpercentage = perInstallmentPercentage;
        //         }
        //       }
        //     }


        //   }
        // }
        // 
        // let runningAmount = 0;

        // for (let i = 0; i < this.customInstallments.length; i++) {

        //   runningAmount += this.customInstallments[i].amount;

        //   // Safety: cap running amount at AreaValue
        //   if (runningAmount > this.data.Areavalue.toString().replace(/,/g, '')) {
        //     runningAmount = this.data.Areavalue.toString().replace(/,/g, '');
        //   }

        //   // Percentage derived from VALUE
        //   this.customInstallments[i].percentage =
        //     Number(((runningAmount / this.data.Areavalue.toString().replace(/,/g, '')) * 100).toFixed(2));
        // }

        console.log(this.customInstallments);

      }
    }
    if (this.data.PlanType == "2") {
      if (this.data.MonthlyInstallment > 0) {
        let installments = this.data.MonthlyInstallment - this.data.DPInstallment;
        for (let i = 0; i < installments; i++) {

          let value = 0;
          let dppecentange = 0;
          if (this.data.DPType == "1") {
            dppecentange = this.data.InstallmentValue;
            value = this.data.Areavalue * dppecentange / 100;
          }
          else if (this.data.DPType == "2") {
            value = this.data.InstallmentValue;
            dppecentange = value / this.data.Areavalue * 100;
          }
          if (this.data.PossessionMonth == this.customInstallments.length + 1) {
            if (this.customInstallments[this.customInstallments.length - 1].percentage != 70) {

            }
          }
          this.customInstallments.push({
            amount: value,
            dueDate: this.calculateFutureDate(this.customInstallments.length),
            percentage: this.customInstallments[this.customInstallments.length - 1].percentage + dppecentange,
            description: "Installment " + (i + 1),
            actualpercentage: dppecentange,
          });
        }
        //    for (let i = 1; i < this.customInstallments.length; i++) {
        //    let value=0;
        //   let dppecentange=0;

        //   if(this.data.PossessionMonth==i){
        //     if(this.customInstallments[i].percentage!=70){
        //      let diff=70 - this.customInstallments[i].percentage;
        //      if(diff>0){
        //       if(this.data.BallonPaymentMode=="1"){
        //         let percentage=((this.data.PossessionMonth-this.data.DPInstallment)/4).toFixed(0);
        //         let ballonvalue=this.data.Areavalue*(parseFloat(percentage))/100;
        //       }
        //      } 
        //     }
        //   }

        // }


        // Assume customInstallments is already filled by your FIRST LOOP
        // This code starts AFTER that loop

        for (let i = 0; i < this.customInstallments.length; i++) {

          if (this.data.PossessionMonth === i + 1) {

            const currentPercentage = this.customInstallments[i].percentage;
            const diffTo70 = this.data.BeforePossessionMonth - currentPercentage;

            /* ---------- 70% DISTRIBUTION (BEFORE / AT POSSESSION) ---------- */

            if (diffTo70 > 0 && this.data.BallonPaymentMode === "1") {

              const remainingMonths =
                this.data.PossessionMonth - this.data.DPInstallment;

              const quarters = Math.floor(remainingMonths / 3);
              const perQuarterPercentage = diffTo70 / quarters;

              const perQuarterAmount =
                (this.data.Areavalue * perQuarterPercentage) / 100;

              let quarterIndex = 0;

              for (
                let j = this.data.DPInstallment + 2;
                j <= this.data.PossessionMonth && quarterIndex < quarters;
                j += 3
              ) {
                this.customInstallments[j].amount += perQuarterAmount;
                this.customInstallments[j].percentage += perQuarterPercentage;
                this.customInstallments[j].actualpercentage += perQuarterPercentage;
                quarterIndex++;
              }
              /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

              const afterPossession =
                (this.customInstallments.length) - this.data.PossessionMonth;

              if (afterPossession > 0) {

                const perInstallmentPercentage = (100 - this.data.BeforePossessionMonth) / afterPossession;
                const perInstallmentAmount =
                  (this.data.Areavalue * perInstallmentPercentage) / 100;

                for (
                  let k = this.data.PossessionMonth;
                  k < this.customInstallments.length;
                  k++
                ) {
                  this.customInstallments[k].amount = perInstallmentAmount;
                  this.customInstallments[k].percentage = perInstallmentPercentage;
                  this.customInstallments[k].actualpercentage = perInstallmentPercentage;
                }
              }
            }
            if (diffTo70 > 0 && this.data.BallonPaymentMode === "2") {

              const remainingMonths =
                this.data.PossessionMonth - this.data.DPInstallment;

              const quarters = Math.floor(remainingMonths / 6);
              const perQuarterPercentage = diffTo70 / quarters;

              const perQuarterAmount =
                (this.data.Areavalue * perQuarterPercentage) / 100;

              let quarterIndex = 0;

              for (
                let j = this.data.DPInstallment + 5;
                j <= this.data.PossessionMonth && quarterIndex < quarters;
                j += 6
              ) {
                this.customInstallments[j].amount += perQuarterAmount;
                this.customInstallments[j].percentage += perQuarterPercentage;
                this.customInstallments[j].actualpercentage = perQuarterPercentage;

                quarterIndex++;
              }

              /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

              const afterPossession =
                (this.customInstallments.length) - this.data.PossessionMonth;

              if (afterPossession > 0) {

                const perInstallmentPercentage = 30 / afterPossession;
                const perInstallmentAmount =
                  (this.data.Areavalue * perInstallmentPercentage) / 100;

                for (
                  let k = this.data.PossessionMonth;
                  k < this.customInstallments.length;
                  k++
                ) {
                  this.customInstallments[k].amount = perInstallmentAmount;
                  this.customInstallments[k].percentage = perInstallmentPercentage;
                  this.customInstallments[k].actualpercentage = perInstallmentPercentage;
                }
              }
            }

            if (diffTo70 > 0 && this.data.BallonPaymentMode === "3") {

              const remainingMonths =
                this.data.PossessionMonth - this.data.DPInstallment;

              const quarters = Math.floor(remainingMonths / 12);
              const perQuarterPercentage = diffTo70 / quarters;

              const perQuarterAmount =
                (this.data.Areavalue * perQuarterPercentage) / 100;

              let quarterIndex = 0;

              for (
                let j = this.data.DPInstallment + 11;
                j <= this.data.PossessionMonth && quarterIndex < quarters;
                j += 12
              ) {
                this.customInstallments[j].amount += perQuarterAmount;
                this.customInstallments[j].percentage += perQuarterPercentage;
                this.customInstallments[j].actualpercentage = perQuarterPercentage;

                quarterIndex++;
              }

              /* ---------- 30% DISTRIBUTION (AFTER POSSESSION) ---------- */

              const afterPossession =
                (this.customInstallments.length) - this.data.PossessionMonth;

              if (afterPossession > 0) {

                const perInstallmentPercentage = 30 / afterPossession;
                const perInstallmentAmount =
                  (this.data.Areavalue * perInstallmentPercentage) / 100;

                for (
                  let k = this.data.PossessionMonth;
                  k < this.customInstallments.length;
                  k++
                ) {
                  this.customInstallments[k].amount = perInstallmentAmount;
                  this.customInstallments[k].percentage = perInstallmentPercentage;
                  this.customInstallments[k].actualpercentage = perInstallmentPercentage;
                }
              }
            }


          }
        }

        let runningAmount = 0;

        for (let i = 0; i < this.customInstallments.length; i++) {

          runningAmount += this.customInstallments[i].amount;

          // Safety: cap running amount at AreaValue
          if (runningAmount > this.data.Areavalue.toString().replace(/,/g, '')) {
            runningAmount = this.data.Areavalue.toString().replace(/,/g, '');
          }

          // Percentage derived from VALUE
          this.customInstallments[i].percentage =
            Number(((runningAmount / this.data.Areavalue.toString().replace(/,/g, '')) * 100).toFixed(2));
        }

        console.log(this.customInstallments);

      }
    }
  }
  updateCustomPlan() {
    if (this.data.DPInstallment == null || this.data.MonthlyInstallment == null) {
      alert('Please enter valid installment amounts');
      return;
    }
    if (this.data.DPInstallment < 0 || this.data.MonthlyInstallment < 0) {
      alert('Installment amounts cannot be negative');
      return;
    }

    const diff = this.customInstallmentCount - this.customInstallments.length;

    if (diff > 0) {
      // Add new installments
      for (let i = 0; i < diff; i++) {
        this.customInstallments.push({
          amount: 0,
          dueDate: this.calculateFutureDate(this.customInstallments.length + 1),
          percentage: 0
        });
      }
    } else if (diff < 0) {
      // Remove extra installments
      this.customInstallments.splice(this.customInstallmentCount);
    }

    this.calculatePercentages();
  }

  calculatePercentages() {
    const total = this.getCustomTotal();
    let value = 0;
    let percentage = 0;
    this.customInstallments.forEach(installment => {
      value = (installment.amount.toString().replace(/,/g, '') / this.data.Areavalue.toString().replace(/,/g, '')) * 100;
      percentage = percentage + value;
      installment.percentage = percentage;
      //
      //installment.percentage =installment.percentage + value;
    });

    this.totalError = Math.abs(total - this.data.Areavalue.toString().replace(/,/g, '')) > 1; // Allow for small rounding differences
  }
  calculateAreaValue(event: any, type: string) {

    if (type == 'Area') {
      let value = event.target.value.toString().replace(/,/g, '');
      if (value == '' || isNaN(value)) {
        this.data.Areavalue = 0;
        this.data.GrossValue = 0;
        return;
      }
      if (parseFloat(value) > this.installmentPlans[0]?.remainingArea) {
        alert('Entered area exceeds remaining area');
        this.data.Area = 0;
        this.data.Areavalue = 0;
        this.data.GrossValue = 0;
        event.target.value = 0;
        return;
      }
      this.data.Areavalue = value.toString().replace(/,/g, '') * (this.installmentPlans[0]?.costPerProperty);
      this.data.GrossValue = this.data.Areavalue;
    }
    else if (type == 'Discount') {
      let discount = event.target.value.toString().replace(/,/g, '');
      if (discount == '' || isNaN(discount)) {
        this.data.Discount = 0;
        this.data.Areavalue = this.data.Area * (this.installmentPlans[0]?.costPerProperty);

        return;
      }
      if (parseFloat(discount) > 100) {
        alert('Discount cannot be more than 100%');
        event.target.value = 0;
        this.data.Discount = 0;
        this.data.DiscountValue = 0;
        this.data.Areavalue = this.data.Area * (this.installmentPlans[0]?.costPerProperty);
        return;
      }

      this.data.DiscountValue = (this.data.Area * (this.installmentPlans[0]?.costPerProperty)) * (discount / 100);
      this.data.Areavalue = (this.data.Area * (this.installmentPlans[0]?.costPerProperty)) - this.data.DiscountValue;
    }


  }
  getCustomTotal(): number {
    return this.customInstallments.reduce((sum, item) => sum + (+item.amount.toString().replace(/,/g, '') || 0), 0);
  }

  getCustomTotalPercentage(): number {
    return this.customInstallments.reduce((sum, item) => sum + (+item.percentage || 0), 0);
  }


  printCustomPlan() {
    if (this.totalError) {
      alert('Total installment amount must equal sales price before printing');
      return;
    }

    // Update the hidden preview
    const preview = document.getElementById('customPlanPrint');
    if (preview) {
      preview.style.display = 'block';
    }

    // Get all elements to print
    const projectName = document.getElementById('projectName');
    const title = document.getElementById('title');
    const upperTable = document.getElementById('customUperTable');
    const floorPlan = this.includeFloorPlan ? document.getElementById('floorPlanImage') : null;

    const WindowObject = window.open('', 'PrintWindow', 'width=750,height=650,top=50,left=50,toolbars=no,scrollbars=yes,status=no,resizable=yes');

    WindowObject?.document.write(`
      <html>
        <head>
          <title>Custom Payment Plan</title>
          <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
          <style>
            ${this.getPrintStyles()}
          </style>
        </head>
        <body>
          ${title?.outerHTML || ''}
          ${projectName?.outerHTML || ''}
          ${upperTable?.outerHTML || ''}
          ${preview?.outerHTML || ''}
          ${floorPlan?.outerHTML || ''}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.close();
              }, 100);
            };
          </script>
        </body>
      </html>
    `);

    WindowObject?.document.close();

    // Hide the preview again
    if (preview) {
      preview.style.display = 'none';
    }
  }

  getPrintStyles(): string {
    return `
      .not-approved {
        color: red;
        font-weight: bold;
        margin-top: 20px;
        border-top: 1px solid #ccc;
        padding-top: 10px;
      }
      .payment-plan-image {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        display: block;
        margin: 0 auto;
      }
      .payment-plan-box {
        padding: 20px;
        background-color: white;
        border-radius: 10px;
        box-shadow: 0 0 15px rgba(0, 0, 0, 0.1);
      }
      .table, .payment-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 20px;
        background-color: white;
      }
      .table th, .table td, .payment-table td, .payment-table th {
        border: 1px solid #ddd;
        padding: 10px;
        text-align: center;
        font-size: 16px;
      }
      .payment-plan-title, .project-name h1 {
        text-align: center;
      }
      .payment-plan-title {
        font-size: 22px;
        font-weight: bold;
        text-transform: uppercase;
        margin-bottom: 20px;
        position: relative;
      }
      .payment-plan-title:after {
        content: "";
        display: block;
        margin: 8px auto 0;
        width: 100%;
        height: 2px;
        background-color: red;
      }

      
      .project-name h1 {
        font-size: 36px;
        color: #003a6b;
        margin-bottom: 5px;
      }
     
@media print {
  body {
    margin: 0;
    padding: 0;
    width: 210mm;
    height: auto;
  }

  .payment-plan-container {
    padding: 20px;
    width: 100%;
  }

  table.payment-table tfoot {
    display: table-footer-group;
  }

  h2,
  h4 {
    page-break-after: avoid;
  }

  .table,
  .payment-table {
    page-break-inside: auto;
  }

  .table th,
  .table td,
  .payment-table td,
  .payment-table th {
    page-break-inside: avoid;
  }

  img {
    width: 794px;
    height: auto;
    max-width: 100%;
    display: block;
    margin: 20px auto;
    page-break-inside: avoid;
  }

  .print-button,
  .check-button,
  .alert,
  .spinner-border {
    display: none;
  }
    `;
  }

  displayImage(key: string): void {
    this.projectService.downloadFloorFile(key).subscribe(blob => {
      console.log('Received blob:', blob); // Log the blob
      if (blob) {
        // Create a URL for the Blob object
        const url = window.URL.createObjectURL(blob);
        this.imageSrc = url; // Set the image source
      } else {
        console.error('No blob data received.');
      }
    }, error => {
      console.error('Failed to load the image:', error);
      //alert('Failed to load the image.');
    });
  }

  getInstallmentPlans(): void {

    if (this.serialNo) {
      this.projectService.getInstallmentPlans(this.serialNo, this.sNo, this.srno, this.financialYear).subscribe(
        (data) => {
          this.installmentPlans = data;
           this.displayImage(this.installmentPlans[0]?.statusUpdationKey || '');
          this.isLoading = false;
          this.generateInstallmentDates();
          this.salesPrice = this.installmentPlans[0]?.salesPrice || 0;
          console.log('sales price', this.salesPrice);

        },
        (error) => {
          console.error('Error fetching installment plans:', error);
          this.isLoading = false;
          this.hasError = true;
        }
      );
    }
  }


  generateInstallmentDates(): void {
    const numberOfInstallments = this.installmentPlans.length;
    let currentDate = new Date(this.startDate);

    for (let i = 0; i < numberOfInstallments; i++) {
      this.installmentDates.push(new Date(currentDate)); // Push the current date to the array
      currentDate.setMonth(currentDate.getMonth() + 1); // Increment the month
    }
  }

  printPage() {
    // Temporarily hide the floor plan image if the user doesn't want it in the print version
    const floorPlanElement = document.querySelector('.payment-plan-image') as HTMLElement;
    if (floorPlanElement && !this.includeFloorPlan) {
      floorPlanElement.style.display = 'none';
    }

    // Trigger print
    window.print();

    // Restore the floor plan visibility after print if it was hidden
    if (floorPlanElement && !this.includeFloorPlan) {
      floorPlanElement.style.display = 'block';
    }
  }

  getTotalPercentage(): number {
    return 100; // Default to 100%
  }

  getTotalAmount(): number {
    return this.installmentPlans.reduce((total, plan) => total + (Number(plan.amount) || 0), 0);
  }

  formatDuePercentage(due: string): string {
    // Remove the '%' sign and parse the number
    const percentage = parseFloat(due.replace('%', ''));

    // Format it to one decimal place and return it with '%' sign
    return percentage.toFixed(1) + '%';
  }

  getFullFilePath(filePath: string): string {
    let baseUrl = this.configService.getBaseUrl(); // Get the base URL from ConfigService

    // Check if the base URL ends with "/api" and remove it
    if (baseUrl.endsWith('/api')) {
      baseUrl = baseUrl.slice(0, -4); // Remove the last 4 characters ("/api")
    }

    // Replace any backslashes with forward slashes in the filePath
    // const correctedFilePath = filePath.replace(/\\/g, '/');

    // Construct the full file path using the cleaned base URL
    return `${baseUrl}/${filePath}`;
  }


}
