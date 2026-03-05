import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Appointment } from '../model/Appointment.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

  APIURL = "http://localhost:8080/api/appointments";

  constructor(private http: HttpClient, private authService: AuthService) { }

  get() : Observable<any>{
    return this.http.get(this.APIURL);
  }

  save(appointment: Appointment) : Observable<any> {
    return this.http.post(this.APIURL, appointment);
  }

  update(id : any,appointment: any) : Observable<any> {
    return this.http.put(`${this.APIURL}/${id}`, appointment);
  }

  delete(id: any) : Observable<any> {
    const currentUser = this.authService.getCurrentUser();
    const headers = new HttpHeaders({
      'X-User-Role': currentUser?.role || ''
    });
    return this.http.delete(`${this.APIURL}/${id}`, { headers });
  }

  changeStatus(id: any, status: string) : Observable<any> {
    return this.http.patch(`${this.APIURL}/${id}/status`, { status: status });
  }

  searchByPatient(name: string) : Observable<any> {
    return this.http.get(`${this.APIURL}/search/patient?name=${name}`);
  }

  searchByDoctor(name: string) : Observable<any> {
    return this.http.get(`${this.APIURL}/search/doctor?name=${name}`);
  }

  searchById(id: number) : Observable<any> {
    return this.http.get(`${this.APIURL}/search/id?id=${id}`);
  }

  getDoctorAvailability(doctorName: string) : Observable<any> {
    return this.http.get(`http://localhost:8080/api/doctors/availability/${doctorName}`);
  }

  updateDoctorAvailability(doctorName: string, available: boolean) : Observable<any> {
    const currentUser = this.authService.getCurrentUser();
    const headers = new HttpHeaders({
      'X-User-Role': currentUser?.role || ''
    });
    return this.http.put(`http://localhost:8080/api/doctors/availability/${doctorName}`, 
      { available: available }, 
      { headers });
  }

}
