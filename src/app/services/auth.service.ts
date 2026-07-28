import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UpdatePasswordDto } from '../models/model-update-password';
import { tap } from 'rxjs';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl: string;  // Declare baseUrl variable
  private apiUrl: string; 
  
  private updatePasswordUrl: string;

  constructor(private http: HttpClient, private configService: ConfigService) {
    this.baseUrl = this.configService.getBaseUrl();  // Get base URL from ConfigService
    this.apiUrl = `${this.baseUrl}/BusinessPartner/login`;
    
    
    this.updatePasswordUrl = `${this.baseUrl}/BusinessPartner/update-password`;
   }

// Mock function to check if the user is logged in
isLoggedIn(): boolean {
  return !!localStorage.getItem('token');  // Adjust based on how you handle login
}

loginrealtor(userId: string, password: string): Observable<any> {
  const loginData = { userId, password };
  return this.http.post<any>(this.apiUrl, loginData).pipe(
    tap(response => {
      if (response && response.Token) {
        localStorage.setItem('token', response.Token);  // Save the JWT token
        localStorage.setItem('userId', response.UserId);  // Save user ID
        localStorage.setItem('userName', response.BusinessPartnerName); // Save user name
        localStorage.setItem('role', response.partyType);
      }
    })
  );
}

loginemployee(userId: string, password: string): Observable<any> {
  const loginData = { userId, password };
  return this.http.post<any>(`${this.baseUrl}/BusinessPartner/loginEmployee`, loginData).pipe(
    tap(response => {
      if (response && response.Token) {
        localStorage.setItem('token', response.Token);  // Save the JWT token
        localStorage.setItem('userId', response.UserId);  // Save user ID
        localStorage.setItem('userName', response.BusinessPartnerName); // Save user name
        localStorage.setItem('role', response.partyType);
      }
    })
  );
}

logout(): void {
  localStorage.removeItem('token');  // Clear token on logout
  localStorage.removeItem('userId');
  localStorage.removeItem('role');
  localStorage.clear();
 
}

getUserName(): string | null {
  return localStorage.getItem('userName');  // Retrieve the user's name
}

getpartyType(): string | null {
  return localStorage.getItem('role')
}

getUserId(): string | null {
  return localStorage.getItem('userId');
}

updatePassword(updatePasswordDto: UpdatePasswordDto) {
  const userId = this.getUserId();
  if (!userId) {
    throw new Error('User ID not found');
  }
  updatePasswordDto.userId = userId;
  console.log('Update Password DTO:', updatePasswordDto); // Debugging line
  return this.http.post(this.updatePasswordUrl, updatePasswordDto);

}
}