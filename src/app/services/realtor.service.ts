import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Realtor } from '../models/model-realtor';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class RealtorService {

  // private baseUrl = 'http://173.212.251.175:8087/api/Realtor'; // Base URL for the Realtor API
  // private apiUrl = `${this.baseUrl}/realtors`; // API URL for getting realtors
  // private updateApiUrl = `${this.baseUrl}/UpdateRealtor`;

  private baseUrl: string; // Base URL for the Realtor API
  private apiUrl: string;   // API URL for getting realtors
  private updateApiUrl: string; // API URL for updating realtors


  constructor(private http: HttpClient,private configService: ConfigService ) {
    this.baseUrl = this.configService.getBaseUrl(); // Get base URL from ConfigService
    this.apiUrl = `${this.baseUrl}/Realtor/realtors`; // Construct the API URL for getting realtors
    this.updateApiUrl = `${this.baseUrl}/Realtor/UpdateRealtor`; // Construct the update URL
   }

  addRealtor(data: FormData): Observable<any>{
    return this.http.post<any>(`${this.apiUrl}`, data);

  }

 getRealtors(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getAllRealtors(): Observable<Realtor[]> {
    return this.http.get<Realtor[]>(this.apiUrl);
  }

  updateRealtor(id: number,status:string, updatedRealtor: any): Observable<any> {
    return this.http.put(`${this.updateApiUrl}?id=${id}&status=${status}`, updatedRealtor);
  }

  deleteRealtor(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
