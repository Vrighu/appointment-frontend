import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { AppointmentService } from '../../service/appointment.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent implements OnInit {

  currentUser: any = null;
  appointments: any[] = [];
  todayAppointments: any[] = [];
  upcomingAppointments: any[] = [];
  pastAppointments: any[] = [];
  
  totalAppointments: number = 0;
  completedCount: number = 0;
  scheduledCount: number = 0;
  cancelledCount: number = 0;
  dnhCount: number = 0;
  
  isAvailable: boolean = true;
  loading: boolean = true;

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    
    if (!this.currentUser || this.currentUser.role !== 'DOCTOR') {
      alert('Access denied. This page is for doctors only.');
      this.router.navigate(['/appointments']);
      return;
    }
    
    this.loadDoctorAppointments();
    this.loadDoctorAvailability();
  }

  loadDoctorAppointments(): void {
    const doctorName = this.currentUser.fullName || this.currentUser.username;
    
    this.appointmentService.searchByDoctor(doctorName).subscribe({
      next: (data: any) => {
        this.appointments = data;
        this.totalAppointments = data.length;
        this.categorizeAppointments();
        this.calculateStats();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.loading = false;
      }
    });
  }

  categorizeAppointments(): void {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    this.todayAppointments = this.appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDateTime);
      return aptDate >= today && aptDate < tomorrow;
    });

    this.upcomingAppointments = this.appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDateTime);
      return aptDate >= tomorrow && apt.status === 'SCHEDULED';
    });

    this.pastAppointments = this.appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDateTime);
      return aptDate < today;
    }).sort((a, b) => new Date(b.appointmentDateTime).getTime() - new Date(a.appointmentDateTime).getTime());
  }

  calculateStats(): void {
    this.completedCount = this.appointments.filter(apt => apt.status === 'COMPLETED').length;
    this.scheduledCount = this.appointments.filter(apt => apt.status === 'SCHEDULED').length;
    this.cancelledCount = this.appointments.filter(apt => apt.status === 'CANCELLED').length;
    this.dnhCount = this.appointments.filter(apt => apt.status === 'DNH').length;
  }

  loadDoctorAvailability(): void {
    const doctorName = this.currentUser.fullName || this.currentUser.username;
    
    this.appointmentService.getDoctorAvailability(doctorName).subscribe({
      next: (data: any) => {
        this.isAvailable = data.available;
      },
      error: (error) => {
        console.error('Error loading availability:', error);
      }
    });
  }

  toggleAvailability(): void {
    const doctorName = this.currentUser.fullName || this.currentUser.username;
    
    this.appointmentService.updateDoctorAvailability(doctorName, !this.isAvailable).subscribe({
      next: (data: any) => {
        this.isAvailable = data.available;
        const status = this.isAvailable ? 'Available' : 'Not Available';
        alert(`Your availability has been set to: ${status}`);
      },
      error: (error) => {
        console.error('Error updating availability:', error);
        alert('Failed to update availability. Please try again.');
      }
    });
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'SCHEDULED': return 'badge bg-primary';
      case 'COMPLETED': return 'badge bg-success';
      case 'CANCELLED': return 'badge bg-danger';
      case 'DNH': return 'badge bg-warning text-dark';
      default: return 'badge bg-secondary';
    }
  }

  formatDateTime(dateTime: string): string {
    const date = new Date(dateTime);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTime(dateTime: string): string {
    const date = new Date(dateTime);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  refreshData(): void {
    this.loading = true;
    this.loadDoctorAppointments();
  }
}
