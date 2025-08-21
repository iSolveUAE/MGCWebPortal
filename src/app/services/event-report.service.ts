import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EventReport } from '../models/model-event-report';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class EventReportService {

  // private apiUrl = 'http://173.212.251.175:8087/api/EventReport';
  private baseUrl: string; 
  private apiUrl: string; 

  constructor(private http: HttpClient,private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();  // Get base URL from ConfigService
    this.apiUrl = `${this.baseUrl}/EventReport`;
  }

  createEventReport(eventReport: EventReport): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}`, eventReport);
  }

  getAllEventReports(): Observable<EventReport[]> {
    return this.http.get<EventReport[]>(this.apiUrl);
  }

    // Update an existing event report
    updateEventReport(eventReport: EventReport): Observable<void> {
      return this.http.put<void>(`${this.apiUrl}/${eventReport.eventId}`, eventReport);
    }

    getEventReportById(id: number): Observable<EventReport> {
      return this.http.get<EventReport>(`${this.apiUrl}/${id}`);
    }
    
    getUserEventReports(userId: string): Observable<EventReport[]> {
      return this.http.get<EventReport[]>(`${this.apiUrl}/user/${userId}`);
    }
  
    // Delete an event report by ID
    deleteEventReport(eventId: number): Observable<void> {
      return this.http.delete<void>(`${this.apiUrl}/${eventId}`);
    }


    getEmail(): Observable<any>{
      return this.http.get(`${this.baseUrl}/DomainEmail`);
    }

    saveEmail(data:any): Observable<any>{
return this.http.post(`${this.baseUrl}/DomainEmail/save`,data);
    }

}
