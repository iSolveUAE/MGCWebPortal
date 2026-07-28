import { Component,OnInit, ViewChild } from '@angular/core';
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
  };
  @ViewChild('toast') toastElement: any;
  
  
  selectedRealtor: any = null;
  currentAction: string = ''; // 'approve', 'decline', 'delete'
  
  declineSubmitted: boolean = false;
  
  // Toast properties
  toastClass: string = '';
  toastIcon: string = '';
  toastTitle: string = '';
  toastMessage: string = '';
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


  // Open confirmation modal
  openConfirmModal(realtor: any, action: string): void {
    this.selectedRealtor = realtor;
    this.currentAction = action;
    this.declineReason = '';
    this.declineSubmitted = false;
    
    // Use Bootstrap's modal API
    const modalElement = document.getElementById('confirmModal');
    if (modalElement) {
      const modal = new (window as any).bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  // Get modal header class based on action
  getModalHeaderClass(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'bg-success';
      case 'decline':
        return 'bg-danger';
      case 'delete':
        return 'bg-warning';
      default:
        return 'bg-primary';
    }
  }

  // Get modal icon based on action
  getModalIcon(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'fa-check-circle me-2';
      case 'decline':
        return 'fa-times-circle me-2';
      case 'delete':
        return 'fa-exclamation-triangle me-2';
      default:
        return 'fa-info-circle me-2';
    }
  }

  // Get modal title
  getModalTitle(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'Confirm Approval';
      case 'decline':
        return 'Confirm Decline';
      case 'delete':
        return 'Confirm Delete';
      default:
        return 'Confirm Action';
    }
  }

  // Get confirmation icon class
  getConfirmationIconClass(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'confirmation-approve';
      case 'decline':
        return 'confirmation-decline';
      case 'delete':
        return 'confirmation-delete';
      default:
        return 'confirmation-approve';
    }
  }

  // Get confirmation icon
  getConfirmationIcon(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'fa-check-circle';
      case 'decline':
        return 'fa-times-circle';
      case 'delete':
        return 'fa-exclamation-triangle';
      default:
        return 'fa-question-circle';
    }
  }

  // Get confirmation message
  getConfirmationMessage(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'Are you sure you want to approve this realtor?';
      case 'decline':
        return 'Are you sure you want to decline this realtor?';
      case 'delete':
        return 'Are you sure you want to delete this realtor? This action cannot be undone.';
      default:
        return 'Are you sure you want to perform this action?';
    }
  }

  // Get confirm button class
  getConfirmButtonClass(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'btn-success';
      case 'decline':
        return 'btn-danger';
      case 'delete':
        return 'btn-warning';
      default:
        return 'btn-primary';
    }
  }

  // Get confirm button icon
  getConfirmButtonIcon(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'fa-check me-1';
      case 'decline':
        return 'fa-times me-1';
      case 'delete':
        return 'fa-trash me-1';
      default:
        return 'fa-check me-1';
    }
  }

  // Get confirm button text
  getConfirmButtonText(): string {
    switch (this.currentAction) {
      case 'approve':
        return 'Yes, Approve';
      case 'decline':
        return 'Yes, Decline';
      case 'delete':
        return 'Yes, Delete';
      default:
        return 'Confirm';
    }
  }

  // Confirm the action
  confirmAction(): void {
    if (this.currentAction === 'decline' && !this.declineReason) {
      this.declineSubmitted = true;
      return;
    }

    switch (this.currentAction) {
      case 'approve':
        this.approveRealtor(this.selectedRealtor);
        break;
      case 'decline':
        this.declineRealtor(this.selectedRealtor);
        break;
      case 'delete':
        this.deleteRealtor(this.selectedRealtor);
        break;
    }

    // Close modal
    const modalElement = document.getElementById('confirmModal');
    if (modalElement) {
      const modal = (window as any).bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  // Approve realtor
  approveRealtor(realtor: any): void {
    debugger
     this.realtorService.updateRealtor(realtor.serialNo,'True',realtor).subscribe(() => {
      this.fetchRequests(); // Refresh the list after approval
      console.log('Approving realtor:', realtor.serialNo);
    
    // Update the realtor status locally
    realtor.approved = 'True';
    
    // Show success toast
    this.showToast(
      'toast-success',
      'fa-check-circle',
      'Success',
      `${realtor.realtorName} has been approved successfully.`
    );
    });
    
    
    // You would typically make an API call here
    // this.realtorService.updateRealtorStatus(realtor.serialNo, 'True').subscribe(...)
  }

  // Decline realtor
  declineRealtor(realtor: any): void {
    if (!this.declineReason) return;
    
    // Your API call to decline realtor with reason
    console.log('Declining realtor:', realtor.serialNo, 'Reason:', this.declineReason);
    
    // Update the realtor status locally
    realtor.approved = 'False';
    realtor.declineReason = this.declineReason;
    
    // Show success toast
    this.showToast(
      'toast-error',
      'fa-times-circle',
      'Declined',
      `${realtor.realtorName}'s application has been declined.`
    );
    
    // You would typically make an API call here
    // this.realtorService.declineRealtor(realtor.serialNo, this.declineReason).subscribe(...)
  }

  // Delete realtor
  deleteRealtor(realtor: any): void {
     this.realtorService.deleteRealtor(realtor.serialNo).subscribe(() => {
      this.loadRealtors(); // Refresh the list
      console.log('Deleting realtor:', realtor.serialNo);
    
    // Remove from local array
    const index = this.realtors.indexOf(realtor);
    if (index > -1) {
      this.realtors.splice(index, 1);
    }
    
    // Show success toast
    this.showToast(
      'toast-error',
      'fa-trash-alt',
      'Deleted',
      `${realtor.realtorName} has been deleted successfully.`
    );
    });
   
  }

  // Show toast notification
  showToast(toastClass: string, icon: string, title: string, message: string): void {
    this.toastClass = toastClass;
    this.toastIcon = icon;
    this.toastTitle = title;
    this.toastMessage = message;
    
    // setTimeout(() => {
    //   if (this.toastElement) {
    //     const toast = new Toast(this.toastElement.nativeElement, {
    //       autohide: true,
    //       delay: 3000
    //     });
    //     toast.show();
    //   }
    // }, 100);
  }

  // Original methods
  

  getRealtorBadgeClass(approved: any): string {
    if (approved === 'True' || approved === true) {
      return 'status-approved';
    } else if (approved === 'False' || approved === false) {
      return 'status-declined';
    } else {
      return 'status-pending';
    }
  }

  getRealtorStatusText(approved: any): string {
    if (approved === 'True' || approved === true) {
      return 'Approved';
    } else if (approved === 'False' || approved === false) {
      return 'Declined';
    } else {
      return 'Pending';
    }
  }

  getStatusIcon(approved: any): string {
    if (approved === 'True' || approved === true) {
      return 'fa-check-circle';
    } else if (approved === 'False' || approved === false) {
      return 'fa-times-circle';
    } else {
      return 'fa-clock';
    }
  }

  getSocialPlatform(link: string): string {
    if (link.includes('facebook.com')) return 'Facebook';
    if (link.includes('instagram.com')) return 'Instagram';
    if (link.includes('twitter.com') || link.includes('x.com')) return 'Twitter';
    if (link.includes('linkedin.com')) return 'LinkedIn';
    if (link.includes('youtube.com')) return 'YouTube';
    
    try {
      const url = new URL(link);
      return url.hostname.replace('www.', '');
    } catch {
      return link.length > 30 ? link.substring(0, 30) + '...' : link;
    }
  }
}
