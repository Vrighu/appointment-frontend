import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {

  registerForm = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    fullName: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl('HOSPITAL_STAFF', [Validators.required])
  });

  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;
  currentUserRole: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Check if user is admin
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      alert('Only administrators can register new users');
      this.router.navigate(['/appointments']);
      return;
    }
    this.currentUserRole = user.role;
  }

  register() {
    if (this.registerForm.invalid) {
      this.errorMessage = 'Please fill in all fields correctly';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const userData = {
      username: this.registerForm.value.username!,
      password: this.registerForm.value.password!,
      fullName: this.registerForm.value.fullName!,
      email: this.registerForm.value.email!,
      role: this.registerForm.value.role!
    };

    this.authService.register(userData).subscribe({
      next: (response: any) => {
        console.log('Registration successful', response);
        this.successMessage = 'User registered successfully!';
        this.registerForm.reset();
        this.registerForm.patchValue({ role: 'HOSPITAL_STAFF' });
      },
      error: (error: any) => {
        this.isLoading = false;
        console.error('Registration error', error);
        this.errorMessage = typeof error.error === 'string' ? error.error : 'Registration failed. Please try again.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  backToAppointments() {
    this.router.navigate(['/appointments']);
  }
}
