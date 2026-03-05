import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Appointment } from 'src/app/model/Appointment.model';
import { AppointmentService } from 'src/app/service/appointment.service';
import { AuthService } from 'src/app/service/auth.service';

@Component({
  selector: 'app-appointment',
  templateUrl: './appointment.component.html',
  styleUrls: ['./appointment.component.css']
})
export class AppointmentComponent {

  appointmentForm = new FormGroup({
    id: new FormControl(0),
    patientName: new FormControl("", [Validators.required]),
    doctorName: new FormControl("", [Validators.required]),
    appointmentDateTime: new FormControl("", [Validators.required]),
    description: new FormControl("", [Validators.required]),
    status: new FormControl("", [Validators.required]),

    
  })
  
  error = '';


  constructor(private appointmentService: AppointmentService,
    private router:Router,
    public authService: AuthService
  ) { }

  appointments: Appointment[] = [];
  
  searchFilterType: string = 'patient';
  searchTerm: string = '';
  isSearching: boolean = false;

  ngOnInit() {
    this.getAppointments();
  }

  isInserted: boolean = true;

  revert() {
    this.isInserted = !this.isInserted;
    this.appointmentForm.patchValue({
      id: 0,
      patientName: "",
      doctorName: "",
      appointmentDateTime: "",
      description: "",
      status: "",
    });
  }

  update() {
    let sampleAppointment: any = this.appointmentForm.value;


    const localdate = sampleAppointment.appointmentDateTime;
    const formatedDate = localdate.replace('T', 'T') + ':00';
    const appointmentData = {

      ...sampleAppointment, appointmentDateTime: formatedDate

    };

    this.appointmentService.update(appointmentData.id, appointmentData).subscribe({
      next: (data) => {
        alert("Appointment Updated successfully");
        this.revert();
        this.getAppointments();
      },
      error: (error) => {
        console.log('Update error:', error);
        const errorMessage = typeof error.error === 'string' ? error.error : 'Failed to update appointment';
        
        // Check if it's a version conflict
        if (errorMessage.includes('Version conflict') || errorMessage.includes('modified by another user')) {
          alert('⚠️ Version Conflict\\n\\n' + errorMessage + '\\n\\nRefreshing appointment list...');
          this.getAppointments(); // Refresh to get latest data
          this.revert(); // Reset form
        } else {
          alert(errorMessage);
        }
      },
      complete: () => { console.log("data updates successfully"); }
    })
  }

  updateToPatchInformation(user: any) {
    // Format the date for datetime-local input (remove seconds)
    const formattedAppointment = {
      ...user,
      appointmentDateTime: user.appointmentDateTime ? user.appointmentDateTime.substring(0, 16) : ''
    };
    this.appointmentForm.patchValue(formattedAppointment);
    this.isInserted = !this.isInserted;
  }

  changeDate() {
    let data = this.appointmentForm.value;
    let tempDate = data.appointmentDateTime?.split("T")[0] || new Date().toISOString().split("T")[0];
    let selectedDate = new Date(tempDate?.toString());
    let currentDate = new Date();

    if(currentDate > selectedDate){
      alert("Please select new Date");
      this.appointmentForm.patchValue({
        ...data, appointmentDateTime: ""
      })
      return;
    }

  }

  insert() {
    console.log(this.appointmentForm.value);
    let appointment: any = this.appointmentForm.value;
    const localdate = appointment.appointmentDateTime;
    const formatedDate = localdate.replace('T', 'T') + ':00';

    const appointmentData = {

      ...appointment, appointmentDateTime: formatedDate

    };
    delete appointmentData.id;
    

    this.appointmentService.save(appointmentData).subscribe({
      next: (data) => {
        alert("Appointment created successfully");
        this.appointmentForm.reset();
        this.appointmentForm.patchValue({
          id: 0,
          status: 'SCHEDULED'
        });
        this.getAppointments();
      },
      error: (err) => {
        const errorMessage = typeof err.error === 'string' ? err.error : 'Failed to create appointment';
        
        // Check if it's a duplicate or concurrent access issue
        if (errorMessage.includes('Duplicate') || errorMessage.includes('already')) {
          alert('⚠️ Duplicate Appointment\\n\\n' + errorMessage);
        } else if (errorMessage.includes('time slot') || errorMessage.includes('another user')) {
          alert('⚠️ Concurrent Access Issue\\n\\n' + errorMessage + '\\n\\nRefreshing appointment list...');
          this.getAppointments(); // Refresh to see latest bookings
        } else {
          alert(errorMessage);
        }
        console.log('Error:', err);
      },
      complete: () => { console.log("data created successfully"); }
    })

  }

  delete(id: any) {
    // Check if user is admin or staff
    if (!this.authService.isAdmin() && !this.authService.isHospitalStaff()) {
      alert('Access denied. Only administrators and staff members can delete appointments.');
      return;
    }

    let temp = confirm("Are you sure you want to delete this appointment? This action cannot be undone and will be reflected to the doctor.");
    if (!temp) {
      return;
    }
    this.appointmentService.delete(id).subscribe({
      next: (data: any) => {
        alert("Appointment has been deleted successfully.");
        this.getAppointments();
      },
      error: (error: any) => {
        console.log(error);
        const errorMessage = typeof error.error === 'string' ? error.error : 'Failed to delete appointment';
        alert(errorMessage);
      },
      complete: () => { console.log("Data deleted successfully"); }
    })
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  canDelete(): boolean {
    return this.authService.isAdmin() || this.authService.isHospitalStaff();
  }

  canChangeStatus(): boolean {
    // Staff and Admin can change status, Doctors cannot
    return this.authService.isAdmin() || this.authService.isHospitalStaff();
  }

  changeStatus(id: any, event: any) {
    const newStatus = event.target.value;
    if (!newStatus) {
      return;
    }

    this.appointmentService.changeStatus(id, newStatus).subscribe({
      next: (data: any) => {
        alert(`Status changed to ${newStatus} successfully`);
        this.getAppointments();
      },
      error: (error: any) => {
        console.log(error);
        alert('Failed to change status');
        this.getAppointments();
      },
      complete: () => console.log("Status changed successfully")
    });
  }



  private getAppointments() {
    this.appointmentService.get().subscribe({
      next: (data: any) => { this.appointments = data; console.log(this.appointments) },
      error: (error) => console.log(error),
      complete: () => console.log("Data retrieved successfully")
    });
  }

  searchAppointments() {
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      alert('Please enter a search term');
      return;
    }

    this.isSearching = true;

    if (this.searchFilterType === 'patient') {
      this.appointmentService.searchByPatient(this.searchTerm).subscribe({
        next: (data: any) => { 
          this.appointments = data; 
          console.log('Search results:', this.appointments);
        },
        error: (error) => {
          console.log(error);
          alert('Error searching appointments');
        },
        complete: () => console.log("Search completed")
      });
    } else if (this.searchFilterType === 'doctor') {
      this.appointmentService.searchByDoctor(this.searchTerm).subscribe({
        next: (data: any) => { 
          this.appointments = data; 
          console.log('Search results:', this.appointments);
        },
        error: (error) => {
          console.log(error);
          alert('Error searching appointments');
        },
        complete: () => console.log("Search completed")
      });
    } else if (this.searchFilterType === 'id') {
      const id = parseInt(this.searchTerm);
      if (isNaN(id)) {
        alert('Please enter a valid ID number');
        return;
      }
      this.appointmentService.searchById(id).subscribe({
        next: (data: any) => { 
          this.appointments = data ? [data] : [];
          console.log('Search results:', this.appointments);
        },
        error: (error) => {
          console.log(error);
          this.appointments = [];
          alert('No appointment found with that ID');
        },
        complete: () => console.log("Search completed")
      });
    }
  }

  clearSearch() {
    this.searchTerm = '';
    this.isSearching = false;
    this.getAppointments();
  }
}
