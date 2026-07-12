import { Component ,OnInit,AfterViewInit } from '@angular/core';
import { ProjectService } from '../../services/project-inventory.service';
import { FloorPlanDetail } from '../../models/model-floor-plan';
import { ColDef,GridApi,GridReadyEvent,ColGroupDef} from 'ag-grid-community';
import { PaymentPlanService } from '../../services/payment-plan.service';
import { ConfigService } from '../../services/config.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-floor-plan',
  templateUrl: './floor-plan.component.html',
  styleUrl: './floor-plan.component.css'
})
export class FloorPlanComponent {

  serialNo?: string;
  sNo?: number;
  srno?: string;
  financialYear?: string;
  private gridApi!: GridApi<any>;
  public themeClass: string ="ag-theme-quartz";
  public floorPlanDetails: FloorPlanDetail[] = [];
  baseUrl: string;
  installmentPlans: any[] = [];
 
  
  colDefs: ColDef[] = [];

  defaultColDef={

    editable: true,
    floatingFilter: true,
    filter: true,
    flex: 1,
    resizable: true, 
    minWidth: 100,
    sortable: true,
  cellStyle: { textAlign: 'center'} ,
   
    wrapText: true, // Wrap Text
    autoHeight: true, // Adjust Cell Height to Fit Wrapped Text
  }
table: any;
  constructor(private projectService: ProjectService,
    private paymentPlanService : PaymentPlanService,
    private configService: ConfigService
  ){ (window as any).onFileChange = this.onFileChange.bind(this);
    this.baseUrl = this.configService.getBaseUrl();
  }
  ngOnInit(): void {
  //   if(localStorage.getItem('projectid')==null || localStorage.getItem('projectid')==undefined){
  //     this.colDefs=  [
  //         // { headerName: "Serial No", field: "serialNo", headerClass: 'custom-header' },
  //         { headerName: "Property Description", field: "propertyDescription", headerClass: 'custom-header' },
  //         { headerName: "Property Details Title", field: "propertyDetailsTitle", headerClass: 'custom-header' },
  //         { headerName: "Floor Name", field: "blockName", headerClass: 'custom-header' },
  //         { headerName: "Area Name", field: "areaName", headerClass: 'custom-header' },
  //         { headerName: "Cost Per Property", field: "costPerProperty", headerClass: 'custom-header' },
  //         // { headerName: "Srno", field: "srno", headerClass: 'custom-header' },
  //         { headerName: "Financial Year", field: "financialYear", headerClass: 'custom-header' },
  //         { headerName: "Project Name", field: "projectName", headerClass: 'custom-header' },
  //         // { headerName: "SNo", field: "sNo", headerClass: 'custom-header' },
  //         { headerName: "Status", field: "status", headerClass: 'custom-header' },
  //         { headerName: "Sales Price", field: "salesPrice", headerClass: 'custom-header' },
  //         {
  //         headerName: "File Status",
  //   field: "fileUpload",
  //   headerClass: 'custom-header',
  //   cellRenderer: (params:any) => {
  //       // Check if the fileUpload field is not null and not empty
  //       if (params.value && params.value.trim() !== '') {
  //           return 'File Uploaded';  // Display this message if a file exists
  //       }
  //       return 'No File';  // Display this message if no file exists
  //   }
  // },
         
  //         {
  //           headerName: 'Upload',
  //           field: 'upload',
  //           editable:false,
  //           filter: false,
  //           minWidth: 150,
  //           cellStyle: { textAlign: 'center' } ,
  //           cellRenderer: (params:any) => {
  //             return  ` <button class="btn btn-primary" onclick="document.getElementById('fileUpload_${params.data.srno}_${params.data.sNo}_${params.data.financialYear}').click();">
  //           Upload file
  //         </button>
  //         <input type="file" id="fileUpload_${params.data.srno}_${params.data.sNo}_${params.data.financialYear}" style="display: none;" onchange="onFileChange(event, '${params.data.srno}', '${params.data.financialYear}', ${params.data.sNo})" />
  //               `;
  //           }
  //         },

  //         // {
  //         //   headerName: 'File Status',
  //         //   field: 'fileUploaded',
  //         //   editable: false,
  //         //   filter: false,
  //         //   minWidth: 150,
  //         //   cellStyle: { textAlign: 'center' },
  //         //   cellRenderer: (params: any) => {
  //         //     if (params.value) {
  //         //       return `<span style="color:green;">Uploaded</span>`;
  //         //     } else {
  //         //       return `<span style="color:red;">Not Uploaded</span>`;
  //         //     }
  //         //   }
  //         // },
  //         // {
  //         //   headerName: 'Download',
  //         //   field: 'fileUrl',
  //         //   editable: false,
  //         //   filter: false,
  //         //   minWidth: 150,
  //         //   cellStyle: { textAlign: 'center' },
  //         //   cellRenderer: (params: any) => {
  //         //     if (params.value) {
  //         //       return `<a href="${params.value}" download>
  //         //                 <button class="btn btn-secondary">Download</button>
  //         //               </a>`;
  //         //     } else {
  //         //       return `<span>No File</span>`;
  //         //     }
  //         //   }
  //         // }
          
  //       ];
  
  //       this.loadFloorPlanDetails();
  //     }
  //     else{
  //       this.colDefs=  [
  //         // { headerName: "Serial No", field: "serialNo", headerClass: 'custom-header' },
  //         { headerName: "Property Description", field: "propertyDescription", headerClass: 'custom-header' },
  //         { headerName: "Property Details Title", field: "propertyDetailsTitle", headerClass: 'custom-header' },
  //         { headerName: "Block Name", field: "blockName", headerClass: 'custom-header' },
  //         { headerName: "Area Name", field: "areaName", headerClass: 'custom-header' },
  //         { headerName: "Cost Per Property", field: "costPerProperty", headerClass: 'custom-header' },
  //         // { headerName: "Srno", field: "srno", headerClass: 'custom-header' },
  //         { headerName: "Financial Year", field: "financialYear", headerClass: 'custom-header' },
  //         { headerName: "Project Name", field: "projectName", headerClass: 'custom-header' },
  //         // { headerName: "SNo", field: "sNo", headerClass: 'custom-header' },
  //         { headerName: "Status", field: "status", headerClass: 'custom-header' },
  //         { headerName: "Sales Price", field: "salesPrice", headerClass: 'custom-header' },
         
          
  //       ];
  //       let id:number=parseInt("0"+localStorage.getItem('projectid'))
  //       this.loadFloorPlanDetailsProjectWise(id);
       
  //     }
  }

ngAfterViewInit() {

  $('#inventoryTable').DataTable({
    processing: true,
    serverSide: true,
    ajax: {
      url: `${this.configService.getBaseUrl()}/ProjectInventory/getAll`,
      type: 'POST',
      contentType: 'application/json',
      beforeSend: function (xhr) {
        const token = localStorage.getItem('token');
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
      },
      data: function (d) {
        return JSON.stringify({
          draw: d.draw,
          start: d.start,
          length: d.length,
          searchValue: d.search.value,
          sortColumn: d.order.length ? d.columns[d.order[0].column].data : null,
          sortDirection: d.order.length ? d.order[0].dir : 'asc'
        });
      }
    },
    columns: [
      { data: 'projectName' },
      { data: 'propertyDescription' },
      { data: 'propertyDetailsTitle' },
      { data: 'blockName' },
      { data: 'costPerProperty' },
      { data: 'salesPrice' },
      { data: 'status' },
      {
        data: 'fileUpload',
        render: function (data: any, type: any, row: any, meta: any) {
          if (data != "0" && data != null && data != "") {
            return `<span style="color:green;">Uploaded</span>`;
          }
          return `<span style="color:red;">Not Uploaded</span>`;
        }
      },
      {
  className: 'text-center',
  data: 'statusUpdationKey',
  render: function (data: any, type: any, row: any, meta: any) {
    if (data != "0" && data != null && data != "") {
      return `<button class="btn btn-primary upload-btn"
                 data-status-updation-key="${row.statusUpdationKey}">
          Upload file
        </button>
        <input type="file" class="file-upload-input" style="display: none;" />`;
    }
    return '';
  }
}
    ]
  });

  // Bind once — delegated to the table body, so it works for rows redrawn on paging/search too
  const tableBody = $('#inventoryTable tbody');

  tableBody.off('click', '.upload-btn').on('click', '.upload-btn', (e) => {
    const button = $(e.currentTarget);
    button.siblings('.file-upload-input').trigger('click');
  });

 tableBody.off('change', '.file-upload-input').on('change', '.file-upload-input', (e) => {
  const input = e.currentTarget as HTMLInputElement;
  const button = $(input).siblings('.upload-btn');
  const srno = button.data('statusUpdationKey'); // jQuery correctly maps this to data-status-updation-key

  this.onFileChange(e as unknown as Event, srno, '', 0);
});
}

 
  loadFloorPlanDetailsProjectWise(id:number): void {
    this.projectService.getProjectInventoryDetails(id).subscribe({
      next: (data) => {
        this.floorPlanDetails = data;
        console.log("Floor plan details loaded successfully.");
      },
      error: (err: any) => console.error('Error loading floor plan details', err)
    });
  }
  ngOnDestroy(){
    localStorage.removeItem('projectid');
  }
  loadFloorPlanDetails(): void {
    this.projectService.getFloorPlanDetails().subscribe({
      next: (data) => {
        this.floorPlanDetails = data;
        console.log("Floor plan details loaded successfully.");

},
      error: (err: any) => console.error('Error loading floor plan details', err)
    });
  }



 
  

  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    params.api.sizeColumnsToFit(); // Fit columns to grid width
  }

  refreshGrid(): void {
    if (this.gridApi) {
      this.gridApi.refreshCells({ force: true });
    }
  }

  onFirstDataRendered(params: any): void {
    params.api.sizeColumnsToFit();  // Resize columns to fit the available width
  }

  onFilterTextBoxChanged(){
    this.gridApi.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box")as HTMLInputElement).value,
    );
  }

  onBtExport(): void {
    this.gridApi.exportDataAsCsv();
  }

  onFileChange(event: Event, srno: string, financialYear: string, sNo: number): void {
    debugger;
    console.log('File selected event triggered');
    const fileInput = event.target as HTMLInputElement;
    if (fileInput.files && fileInput.files.length > 0) {
      const file = fileInput.files[0];

      // Check the file type
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid File Type',
        text: 'Only images (JPEG, PNG) and PDFs are allowed.',
        confirmButtonText: 'OK'
      });
      return; // Exit the function if the file type is not allowed
    }

    this.uploadFile(file, srno, financialYear, sNo);
    }
  }

  uploadFile(file: File, srno: string, financialYear: string, sNo: number): void {

    const formData = new FormData();
    formData.append('file', file);
    formData.append('StatusUpdationKey', srno);
    formData.append('FinancialYear', 'financialYear');
    formData.append('SNo','1');

    console.log('Uploading file with data:', { srno, financialYear, sNo }); // Add this line

    this.projectService.uploadFile(formData).subscribe({
      next: (response) => {
        console.log('File uploaded successfully:', response);
        Swal.fire({
          icon: 'success',
          title: 'File Uploaded!',
          text: response,
          confirmButtonText: 'OK'
        });
        
      },
      error: (err) => {
        console.error('Error uploading file:', err);
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: 'There was an error uploading your file.',
          confirmButtonText: 'Try Again'
        });
       
      }
    });
  }

  

  // uploadButtonRenderer(params: any) {
  //   const button = document.createElement('button');
  //   button.innerHTML = 'Upload';
  //   button.onclick = () => {
  //     document.getElementById(`fileUpload_${params.data.id}`)?.click(); // Ensure the right file input is clicked
  //   };
  //   return button;
  // }

//   onUploadButtonClick(): void {
//     const fileInput = document.getElementById('fileUpload') as HTMLInputElement;
//     if (fileInput) {
//       fileInput.click(); // Open the file dialog
//     } else {
//       console.error('File input not found');
//     }
//   }

//   onFileSelected(event: Event, srno: string, financialYear: string, sno: number): void {
//     const fileInput = event.target as HTMLInputElement;
//     if (fileInput.files && fileInput.files.length > 0) {
//       const file = fileInput.files[0];
  
//       // Call the upload function with the selected file and required metadata
//       this.uploadFile(file, srno, financialYear, sno);
//     }
//   }

//   uploadButtonRenderer(params: any) {
//     const button = document.createElement('button');
//     button.innerHTML = 'Upload';
//     button.onclick = () => {
//       this.onUploadButtonClick();
//     };
  
//     // Listen for file selection and pass the necessary metadata
//     const fileInput = document.getElementById('fileUpload') as HTMLInputElement;
//     fileInput?.addEventListener('change', (event) => {
//       this.onFileSelected(event, params.srno, params.financialYear, params.sno);
//     });
  
//     return button;
//   }

//   // Upload the selected file with metadata
// uploadFile(file: File, srno: string, financialYear: string, sno: number): void {
//   const formData = new FormData();
//   formData.append('file', file);
//   formData.append('Srno', srno);
//   formData.append('FinancialYear', financialYear);
//   formData.append('SNo', sno.toString());

//   // Call your service to upload the file
//   this.projectService.uploadFile(formData).subscribe({
//     next: (response) => {
//       console.log('File uploaded successfully:', response);
//     },
//     error: (err) => {
//       console.error('Error uploading file:', err);
//     }
//   });
// }

}
