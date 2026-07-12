import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Commissions } from '../models/model-commissions';
import { ConfigService } from './config.service';


@Injectable({
  providedIn: 'root'
})
export class BusinessPartnerService {

  // private apiUrl = 'http://173.212.251.175:8087/api/BusinessPartner'
  private baseUrl: string; 
  private apiUrl: string; 

  constructor(private http: HttpClient, private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();  // Get base URL from ConfigService
    this.apiUrl = `${this.baseUrl}/BusinessPartner`;
  }

  getBusinessPartners(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
}
  getBusinessPartnersByTeam(teamId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/TeamWiseEmployee?teamid=${teamId}`);
}

 getTeams(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/teams`);
}
getCommissionsByUserId(userId: string): Observable<Commissions> {
  return this.http.get<Commissions>(`${this.apiUrl}/user/${userId}`);
}

getBusinessPartnerNameByUserId(userId: string): Observable<string> {
  return this.http.get<string>(`${this.apiUrl}/GetBusinessPartnerName/${userId}`, { responseType: 'text' as 'json' });
}

}