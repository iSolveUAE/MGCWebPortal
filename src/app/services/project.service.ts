import { Injectable } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../models/model-projects';
import { ProjectInventoryDetail } from '../models/model-project-inventory';
import { MarketingMaterial } from '../models/model-marketing-material';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectmaterialService {
  // private baseUrl = 'http://173.212.251.175:8087/api'; // Base URL for your API
  // private projectsApiUrl = `${this.baseUrl}/Projects`;
  // private projectInventoryApiUrl = `${this.baseUrl}/ProjectInventory`;
  // private uploadMaterialsUrl = `${this.projectsApiUrl}/upload-materials`;

  private baseUrl: string;  // Base URL for your API
  private projectsApiUrl: string;
  private projectInventoryApiUrl: string;
  private uploadMaterialsUrl: string;

  constructor(private http: HttpClient,private configService: ConfigService) { 
    this.baseUrl = this.configService.getBaseUrl();  // Get base URL from ConfigService
    this.projectsApiUrl = `${this.baseUrl}/Projects`;
    this.projectInventoryApiUrl = `${this.baseUrl}/ProjectInventory`;
    this.uploadMaterialsUrl = `${this.projectsApiUrl}/upload-materials`;
  }

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.projectsApiUrl );
  }

   // Method to get details of a specific project by its SerialNo
   getProjectInventoryDetails(projectId: number): Observable<ProjectInventoryDetail> {
    return this.http.get<ProjectInventoryDetail>(`${this.projectInventoryApiUrl}/${projectId}`);
  }


  uploadMarketingMaterials(materials: MarketingMaterial): Observable<any> {
    const formData = new FormData();
    
    formData.append('serialNo', materials.serialNo.toString());
    if (materials.eBrochure) {
      formData.append('eBrochureFile', materials.eBrochure);
    }
    if (materials.photos) {
      formData.append('photosZipFile', materials.photos);
    }
    if (materials.floorplans) {
      formData.append('floorplansZipFile', materials.floorplans);
    }

    if (materials.projectphoto){
      formData.append('projectPhotoFile',materials.projectphoto);
    }
    formData.append('videoLink', materials.videoLink);

    return this.http.post(this.uploadMaterialsUrl, formData);
  }
  

  getProjectBySerialNumber(serialNo: number): Observable<MarketingMaterial> {
    const params = new HttpParams().set('SerialNo', serialNo.toString());
    return this.http.get<MarketingMaterial>(`${this.projectsApiUrl}/${serialNo}`, { params });
  }
  
}