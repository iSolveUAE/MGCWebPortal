import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BDMChangeRequest } from '../models/model-bdm-change-request';
import { ConfigService } from './config.service';
@Injectable({
  providedIn: 'root'
})
export class BdmChangeRequestService {

  // private apiUrl = 'http://173.212.251.175:8087/api/BDMChangeRequest'; // Replace with your actual API URL
  private baseUrl: string;
  private apiUrl:string;

  constructor(private http: HttpClient,private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();
    this.apiUrl = `${this.baseUrl}/BDMChangeRequest`;

   }

  // Get all BDM Change Requests
  getAllRequests(): Observable<BDMChangeRequest[]> {
    return this.http.get<BDMChangeRequest[]>(`${this.apiUrl}`);
  }

  getUserRequests(userId: string): Observable<BDMChangeRequest[]> {
    return this.http.get<BDMChangeRequest[]>(`${this.apiUrl}/user/${userId}`);
}

  // Add a new BDM Change Request
  addRequest(request: BDMChangeRequest): Observable<BDMChangeRequest> {
    
    return this.http.post<BDMChangeRequest>(`${this.apiUrl}`, request);
  }

  updateRequest(request: BDMChangeRequest): Observable<BDMChangeRequest> {
    return this.http.put<BDMChangeRequest>(`${this.apiUrl}/${request.id}`, request);
  }

   // Delete a BDM Change Request
   deleteRequest(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getBdmChangeRequestById(id: number): Observable<BDMChangeRequest> {
    return this.http.get<BDMChangeRequest>(`${this.apiUrl}/${id}`);
  }
  
}
