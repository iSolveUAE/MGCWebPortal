import { Component, OnInit,AfterViewInit } from '@angular/core';
import { ProjectInventoryDetail } from '../../models/model-project-inventory';
import { ProjectService } from '../../services/project-inventory.service';
import { ActivatedRoute, Router, NavigationEnd} from '@angular/router';
import { filter } from 'rxjs/operators';
import { Project } from '../../models/model-projects';
import { RouterModule } from '@angular/router';
import { PaymentPlanService } from '../../services/payment-plan.service';
import { AuthService } from '../../services/auth.service';
import { KeyValue } from '@angular/common';
declare var bootstrap: any;
@Component({
  selector: 'app-project-inventory',
  templateUrl: './project-inventory.component.html',
  styleUrl: './project-inventory.component.css'
})
export class ProjectInventoryComponent implements AfterViewInit {
  projectDetails: ProjectInventoryDetail[] = [];
 groupedProjectDetails: {
  [blockSerialNo: number]: {
    blockName: string;
    items: ProjectInventoryDetail[];
  };
} = {};
getAvailableArea(detail: any): number {
  const area = Number(detail.areaName) || 0;
  const sold = Number(detail.areaSold) || 0;
   const reseved = Number(detail.reservedArea) || 0;
  return area-reseved - sold;
}
blockOptions: string[] = [];
propertyOptions: string[] = [];
statusOptions: string[] = ['Available', 'Sold'];
selectedBlock: string = 'ALL';
selectedProperty: string = 'ALL';
selectedStatus: string = 'ALL';
  selectedProject:  any;
  isSuperAdmin: boolean = false;
  // selectedDetail: ProjectInventoryDetail | null = null;
  selectedDetail: ProjectInventoryDetail = {
   
        serialNo: '',
        propertyDescription: '',
        blockName: '',
        areaName: '',
        status: '',
        projectSerialNo: '',
        salesPrice: 0,
        sNo: 0,
        srno: '',
        financialYear: '',
        blocksDetailsSerialNo:'',
        propertyDetailsTitle:''
    };

  constructor(private projectService: ProjectService,
    private route: ActivatedRoute, private router: Router,
    private paymentPlanService : PaymentPlanService,private authService:AuthService
  ) { }

prepareFilterOptions() {
  const blocks = new Set<string>();
  const properties = new Set<string>();

  Object.values(this.groupedProjectDetails).forEach((block: any) => {
    blocks.add(block.blockName);

    block.items.forEach((item: any) => {
      properties.add(item.propertyDetailsTitle);
    });
  });

  this.blockOptions = Array.from(blocks);
  this.propertyOptions = Array.from(properties);
}
  ngOnInit(): void {
    const role = this.authService.getpartyType();
    this.isSuperAdmin = role === 'Super Admin';
  }

  ngAfterViewInit(): void {
    this.projectService.selectedProject$.subscribe(project => {
      this.selectedProject = project;
      this.fetchProjectDetails(); // Fetch details when a project is selected
    });


    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      this.fetchProjectDetails();
    });
   
    
    
  // Fetch details initially as well
  this.fetchProjectDetails();
  }
  gotofloorplan(){
    localStorage.setItem("projectid",this.selectedProject.id);
    this.router.navigateByUrl('/floor-plan');
  }
  fetchProjectDetails(): void {
   
    if (this.selectedProject && this.selectedProject.id) {
      this.projectService.getProjectInventoryDetails(this.selectedProject.id).subscribe({
        next: (data) => {
          this.projectDetails = data;
          this.groupByBlockName();
          console.log('Project Inventory Details:', this.projectDetails); // Check the details
        },
        error: (err) => {
          console.error('Error fetching project details:', err);
        }
      });
    } else {
      console.error('No project selected or project ID missing!');
    }
  }


  getGradientStyle(percentage: number | null | undefined): any {
    console.log('percentage',percentage);
  if (percentage == null || isNaN(percentage)) {
    return {
      backgroundColor: '#0D7C66' // Fully available (green) as fallback
    };
  }

  const red = percentage;
  const green = 100 - red;

  return {
    background: `linear-gradient(to right, #C7253E ${red}%, #0D7C66 ${red}%)`,
    color: '#ffffff'
  };
}

  // fetchProjectDetails(): void {
  //   const projectId = +this.route.snapshot.paramMap.get('id')!;
  //   this.projectService.getProjectInventoryDetails(projectId).subscribe({
  //     next: (data) => {
  //       this.projectDetails = data;
  //       this.groupByBlockName(); // Group the data by block name
  //       console.log('Project Details:', this.groupedProjectDetails); // Display data in the console
  //     },
  //     error: (err) => {
  //       console.error('Error fetching project details:', err); // Handle error and display in the console
  //     }
  //   });
  // }

  groupByBlockName(): void {
  this.groupedProjectDetails = this.projectDetails
    .slice()
    .sort((a, b) => {
      const aNo = Number(a.blocksDetailsSerialNo?.trim()) || 0;
      const bNo = Number(b.blocksDetailsSerialNo?.trim()) || 0;
      return aNo - bNo;
    })
    .reduce((acc, detail) => {
      const blockNo = Number(detail.blocksDetailsSerialNo?.trim()) || 0;
      const blockName = detail.blockName || `Block ${blockNo}`;

      if (!acc[blockNo]) {
        acc[blockNo] = {
          blockName,
          items: []
        };
      }

      acc[blockNo].items.push(detail);
      return acc;
    }, {} as {
      [blockSerialNo: number]: {
        blockName: string;
        items: ProjectInventoryDetail[];
      };
    });

this.prepareFilterOptions();
  }
  get filteredGroupedProjectDetails() {
  const result: any = {};

  Object.keys(this.groupedProjectDetails).forEach((key:any) => {
    const block = this.groupedProjectDetails[key];

    // Block filter
    if (this.selectedBlock !== 'ALL' && block.blockName !== this.selectedBlock) {
      return;
    }

    // Item-level filtering
    const filteredItems = block.items.filter((item: any) => {
      const propertyMatch =
        this.selectedProperty === 'ALL' ||
        item.propertyDetailsTitle === this.selectedProperty;

      const statusMatch =
        this.selectedStatus === 'ALL' ||
        item.status === this.selectedStatus;

      return propertyMatch && statusMatch;
    });

    if (filteredItems.length > 0) {
      result[key] = {
        ...block,
        items: filteredItems
      };
    }
  });

  return result;
}

blockKeyComparator = (
  a: KeyValue<string, any>,
  b: KeyValue<string, any>
): number => {
  return Number(a.key) - Number(b.key);
};
  openModal(detail: ProjectInventoryDetail): void {
    this.selectedDetail = detail;
    const modalElement = document.getElementById('detailModal');
    const modalInstance = new bootstrap.Modal(modalElement);
    modalInstance.show();
  }

  download(srno: string, sNo: number,financialYear: string): void {
    this.projectService.downloadFile(srno, sNo, financialYear).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${srno}_${sNo}_${financialYear}.file`; // Adjust the file name as needed
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }, error => {
      console.error('File download error:', error);
      alert('Failed to download the file.');
    });
  }
  goToPaymentPlan(projectSerialNo: string | undefined,button:string): void {
   debugger

    
    if (this.selectedDetail) {
    
        localStorage.setItem('isCustom',button);
        console.log(button);
 
     
      const { sNo, srno, financialYear } = this.selectedDetail;

      console.log('Setting serialNo:', projectSerialNo, 'sNo:', sNo, 'srno:', srno, 'financialYear:', financialYear);

      // Create URL with query parameters
      this.paymentPlanService.setPaymentPlanDetails(projectSerialNo || '', sNo, srno, financialYear);

      

      // Open the payment plan in a new tab without passing values in the URL
      window.open('/payment-plan', '_blank');
    } else {
      console.error('selectedDetail is not defined');
    }
}


goToCustomPaymentPlan(detail: any): void {
  const { sNo, srno, financialYear, salesPrice, projectSerialNo } = detail;

  this.paymentPlanService.setCustomPaymentPlanDetails({
    sNo,
    srno,
    financialYear,
    salesPrice,
    projectSerialNo
  });

  window.open('/custom-payment-plan', '_blank');
}

  // goToPaymentPlan(projectSerialNo: string): void {
  //   debugger
  //   console.log('goToPaymentPlan called with serialNo:', projectSerialNo);
  //  const url = this.router.createUrlTree(['/payment-plan', projectSerialNo]).toString();
  //   window.open(url, '_blank');
  // } 

  }


