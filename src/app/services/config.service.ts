import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  
    private baseUrl: string = 'https://APIs.erealtors.com.pk/api';
  // private baseUrl: string = 'https://localhost:7026/api';

  getBaseUrl(): string {
    return this.baseUrl;
  }
}
