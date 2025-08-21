import { Injectable } from '@angular/core';
import { Booking ,DealerCommissionDto} from '../models/model-booking';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { ConfigService } from './config.service';


@Injectable({
  providedIn: 'root'
})
export class BookingsService {

  // private apiUrl = 'http://173.212.251.175:8087/api/Bookings';
  private baseUrl: string; 
  private apiUrl: string; 
  

  constructor(private http: HttpClient,private authService: AuthService, private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();  // Get base URL from ConfigService
    this.apiUrl = `${this.baseUrl}/Bookings`;
    
  }

  loadBookings(projectStatus: string): Observable<Booking[]> {
    const userId = this.authService.getUserId(); // Get user ID from AuthService
    
    
    if (!userId) {
      throw new Error('User ID is required to load bookings.');
    }

    const params = { userId, projectStatus };

    // Make API call to get bookings by userId
    return this.http.get<Booking[]>(this.apiUrl, { params });
  }

   getDealerCommission(dealerCode: string) {
    return this.http.get<DealerCommissionDto[]>(`${this.apiUrl}/${localStorage.getItem('userId')}`);
  }
}
  
