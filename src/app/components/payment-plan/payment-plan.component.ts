import { Component,OnInit, AfterViewInit } from '@angular/core';
import { PaymentPlanService } from '../../services/payment-plan.service';

import { ProjectService } from '../../services/project-inventory.service';
import { ActivatedRoute } from '@angular/router';
import { ConfigService } from '../../services/config.service';

@Component({
  selector: 'app-payment-plan',
  templateUrl: './payment-plan.component.html',
  styleUrls: ['./payment-plan.component.css'] 
})
export class PaymentPlanComponent implements OnInit{

  serialNo?: string;
  sNo?: number;
  srno?: string;
  financialYear?: string;
  installmentPlans: any[] = [];
  isLoading: boolean = true;
  hasError: boolean = false;
  imageSrc?: string;
  includeFloorPlan: boolean = true;
  installmentDates: Date[] = [];
  startDate: Date = new Date('2024-10-05');
  baseUrl: string;


  isCustom:string ;
  customizePrint: boolean = true;
   customInstallmentCount: number = 4;
  customInstallments: any[] = [];
  
  totalError: boolean = false;
  salesPrice: number = 0;
  

  constructor(private projectService: ProjectService, private route: ActivatedRoute,private paymentPlanService : PaymentPlanService,private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();
    this.isCustom = localStorage.getItem('isCustom') || '';
  }

  ngOnInit(): void {
    
     if (this.isCustom === 'custom') {
      this.initializeCustomPlan();
    }
   
    
    
    const details = this.paymentPlanService.getPaymentPlanDetails();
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

  initializeCustomPlan() {
    // Initialize with default installments
    const equalAmount = Math.floor(this.salesPrice / this.customInstallmentCount);
    const remainder = this.salesPrice % this.customInstallmentCount;
    
    this.customInstallments = Array(this.customInstallmentCount).fill(0).map((_, i) => ({
      amount: i === this.customInstallmentCount - 1 ? equalAmount + remainder : equalAmount,
      dueDate: this.calculateFutureDate(i + 1),
      percentage: 0
    }));
    
    this.calculatePercentages();
  }


   calculateFutureDate(months: number): string {
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    return date.toISOString().split('T')[0];
  }

    updateCustomPlan() {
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
    this.customInstallments.forEach(installment => {
      installment.percentage = (installment.amount / this.salesPrice) * 100;
    });
    
    this.totalError = Math.abs(total - this.salesPrice) > 1; // Allow for small rounding differences
  }

  getCustomTotal(): number {
    return this.customInstallments.reduce((sum, item) => sum + (+item.amount || 0), 0);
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

  displayImage(srno: string, sNo: number, financialYear: string): void {
    this.projectService.downloadFile(srno, sNo, financialYear).subscribe(blob => {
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
      alert('Failed to load the image.');
    });
  }
  
  getInstallmentPlans(): void {
    
    if (this.serialNo) {
      this.projectService.getInstallmentPlans(this.serialNo, this.sNo, this.srno, this.financialYear).subscribe(
        (data) => {
          this.installmentPlans = data;
       
          this.isLoading = false;
          this.generateInstallmentDates();
           this.salesPrice = this.installmentPlans[0]?.salesPrice || 0;
        console.log('sales price',this.salesPrice);
          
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
