import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoadingServiceService } from '../../services/loading-service.service';
import { FormBuilder, FormGroup } from '@angular/forms';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
    loginForm!: FormGroup;
  selectedRole: 'admin' | 'employee' = 'admin';
  showPassword = false;
  isLoading = false;
  errorMessage = '';
  currentYear = new Date().getFullYear();
  userId: string = '';
  password: string = '';
  

constructor(private authService: AuthService, private router: Router, private fb: FormBuilder){}




loginemployee() {
  
  this.authService.loginemployee(this.userId, this.password).subscribe(
    response => {
      
       // Handle successful login
       if (response && response.token && response.userId) {
        localStorage.setItem('token', response.token);  // Save token in localStorage
        localStorage.setItem('userId', response.userId);
        localStorage.setItem('role', response.partyType);
       
        this.router.navigateByUrl('/dashboard').then(() => {
          window.location.reload();  // Reload after navigating to the target route
        });
      } else {
        this.errorMessage = 'Invalid credentials. Please try again.';
      }
    },
    error => {
      // Handle error response
      this.errorMessage = 'Invalid credentials. Please try again.';
    }
  );
}
loginrealtor() {
  
  this.authService.loginrealtor(this.userId, this.password).subscribe(
    response => {
      
       // Handle successful login
       if (response && response.token && response.userId) {
        localStorage.setItem('token', response.token);  // Save token in localStorage
        localStorage.setItem('userId', response.userId);
        localStorage.setItem('role', response.partyType);
       
        this.router.navigateByUrl('/dashboard').then(() => {
          window.location.reload();  // Reload after navigating to the target route
        });
      } else {
        this.errorMessage = 'Invalid credentials. Please try again.';
      }
    },
    error => {
      // Handle error response
      this.errorMessage = 'Invalid credentials. Please try again.';
    }
  );
}
}
