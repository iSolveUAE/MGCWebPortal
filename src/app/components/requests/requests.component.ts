import { Component,OnInit } from '@angular/core';
import { RequestsService } from '../../services/requests-service.service';
import { BDMChangeRequest } from '../../models/model-bdm-change-request';
import { Realtor } from '../../models/model-realtor';
import { EventReport } from '../../models/model-event-report';
import { EventReportService } from '../../services/event-report.service';
import { RealtorService } from '../../services/realtor.service';
import { BdmChangeRequestService } from '../../services/bdm-change-request.service';
import { ConfigService } from '../../services/config.service';
import { response } from 'express';
import { error } from 'console';
import Swal from 'sweetalert2';

declare var bootstrap:any
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.css'
})
export class RequestsComponent implements OnInit {
  requests: any[] = []; // You can define a specific interface for the requests if needed
  bdmChangeRequests: BDMChangeRequest[] = [];
  eventReports: EventReport[] = [];
  realtors: Realtor[] = [];
  declineReason: string = '';
  modalImageUrl: string = '';
  selectedRealtorId: number =0;
  baseUrl: string = '';
  model = {
   domainEmail: '',
  smtpServer: '',
  port: null,
  username: '',
  password: ''
  }

  constructor(private requestsService: RequestsService,private bdmChangeRequestService: BdmChangeRequestService,
    private eventReportService: EventReportService,
    private realtorService: RealtorService,private configService: ConfigService) {
      this.baseUrl = this.configService.getBaseUrl();
    }

  ngOnInit(): void {
    this.fetchRequests();
    this.loadBDMChangeRequests();
    this.loadEventReports();
    this.loadRealtors();
    this.getSmtpSettings();
  }
getSmtpSettings(): void {
  this.eventReportService.getEmail().subscribe({
    next: (response: any) => {
      this.model.smtpServer = response.smtpServer || '';
      this.model.port = response.port || 587;
      this.model.username = response.username || '';
      this.model.password = response.password || '';
    },
    error: (err) => {
      console.error('Error fetching SMTP settings: ', err);
    }
  });
}

// In your component.ts file
getRealtorStatusText(approved: boolean | null): string {
  if (approved === true) return 'Approved';
  if (approved === false) return 'Declined';
  return 'Pending'; // This covers null and undefined
}

getRealtorBadgeClass(approved: boolean | null): string {
  if (approved === true) return 'bg-success';
  if (approved === false) return 'bg-danger';
  return 'bg-warning text-dark'; // This covers null and undefined
}


saveSmtpEmail():void {
 
  this.eventReportService.saveEmail(this.model).subscribe({
next:()=>{

  Swal.fire({
               title: 'Success!',
               text: 'Smtp Server Settings Saved SuccessFully',
               icon: 'success',
               confirmButtonText: 'OK'
             });

},
error: (err)=>{
  Swal.fire({
               title: 'Error!',
               text: 'Failed to add Settings . Please try again later.',
               icon: 'error',
               confirmButtonText: 'OK'
             });
}
  });

}

  getFullImageUrl(relativePath: string): string {
    const sanitizedBase = this.baseUrl.replace(/\/api\/?$/, '');
  return `${sanitizedBase}/${relativePath}`;
  }

  openModal(imageUrl: string) {
    this.modalImageUrl = imageUrl;
    const modal = new (window as any).bootstrap.Modal(
      document.getElementById('imageModal')
    );
    modal.show();
  }

  isRealtorApproved(approved: string): boolean {
    return Number(approved) === 1;
  }

  loadBDMChangeRequests(): void {
    this.bdmChangeRequestService.getAllRequests().subscribe(requests => {
      this.bdmChangeRequests = requests;
    });
  }

  loadEventReports(): void {
    this.eventReportService.getAllEventReports().subscribe(reports => {
      this.eventReports = reports;
    });
  }

  loadRealtors(): void {
    this.realtorService.getAllRealtors().subscribe(realtors => {
      this.realtors = realtors;
     console.log("realtors",this.realtors);
    });
  }

  updateBdmChangeRequestStatus(id: number, status: string): void {
    // Fetch the full BDMChangeRequest object by its ID
    this.bdmChangeRequestService.getBdmChangeRequestById(id).subscribe(bdmRequest => {
      if (bdmRequest) {
        // Update the status
        bdmRequest.status = status;
  
        // Pass the full BDMChangeRequest object to the update method
        this.bdmChangeRequestService.updateRequest(bdmRequest).subscribe(() => {
          this.loadBDMChangeRequests(); // Refresh the list of requests
        });
      }
    });
  }
  

  updateEventReportStatus(id: number, status: string): void {
    // First, fetch the event report by its ID
    this.eventReportService.getEventReportById(id).subscribe(eventReport => {
      if (eventReport) {
        // Update the status of the fetched event report
        eventReport.status = status;
        
        // Now pass the entire eventReport object to the update method
        this.eventReportService.updateEventReport(eventReport).subscribe(() => {
          this.loadEventReports(); // Refresh the list
        });
      }
    });
  }

  deleteBDMChangeRequest(id: number): void {
    this.bdmChangeRequestService.deleteRequest(id).subscribe(() => {
      this.loadBDMChangeRequests(); // Refresh the list
    });
  }

  deleteEventReport(id: number): void {
    this.eventReportService.deleteEventReport(id).subscribe(() => {
      this.loadEventReports(); // Refresh the list
    });
  }
openDeclineModal(id:number) {
    this.selectedRealtorId = id;
 
  this.declineReason = '';
}


  updateRealtorStatus(id: number, status: string) {
    this.realtorService.getRealtors(id).subscribe((realtorData) => {
    if (!realtorData) return;
  const reason = this.declineReason;
  realtorData.declineReason = reason;
    const updatedRealtor = { ...realtorData, status }; // Make sure status is included

    this.realtorService.updateRealtor(id, status, updatedRealtor).subscribe(() => {
      this.loadRealtors(); // Refresh the list after update
      this.closeDeclineModal();
     
       Swal.fire({
               title: 'Success!',
               text: 'Request Status Updated',
               icon: 'success',
               confirmButtonText: 'OK'
             });
         
    });
  });
  }

  closeDeclineModal() {
  const modalEl = document.getElementById('declineReasonModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();
  }
}
 

  deleteRealtor(id: number): void {
    this.realtorService.deleteRealtor(id).subscribe(() => {
      this.loadRealtors(); // Refresh the list
    });
  }

  fetchRequests(): void {
    this.requestsService.getAllRequests().subscribe(
      (data) => {
        this.requests = data; // Handle the fetched requests
      },
      (error) => {
        console.error('Error fetching requests:', error);
      }
    );
  }

  approveRequest(requestId: number): void {
    this.requestsService.approveRequest(requestId).subscribe(() => {
      this.fetchRequests(); // Refresh the list after approval
    });
  }

  cancelRequest(requestId: number): void {
    this.requestsService.cancelRequest(requestId).subscribe(() => {
      this.fetchRequests(); // Refresh the list after cancellation
    });
  }



  
}
