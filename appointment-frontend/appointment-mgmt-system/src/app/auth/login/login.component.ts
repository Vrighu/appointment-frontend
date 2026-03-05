import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required])
  });

  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // If already logged in, redirect based on role
    if (this.authService.isLoggedIn()) {
      if (this.authService.isDoctor()) {
        this.router.navigate(['/doctor-dashboard']);
      } else {
        this.router.navigate(['/appointments']);
      }
    }
  }

  login() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const credentials = {
      username: this.loginForm.value.username!,
      password: this.loginForm.value.password!
    };

    this.authService.login(credentials).subscribe({
      next: (response: any) => {
        console.log('Login successful', response);
        // Redirect based on user role
        if (response.role === 'DOCTOR') {
          this.router.navigate(['/doctor-dashboard']);
        } else {
          this.router.navigate(['/appointments']);
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        console.error('Login error', error);
        this.errorMessage = typeof error.error === 'string' ? error.error : 'Invalid username or password';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
