import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private APIURL = "http://localhost:8080/api/auth";
  private currentUser: any = null;

  constructor(private http: HttpClient) {
    // Load user from localStorage on service init
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUser = JSON.parse(storedUser);
    }
  }

  login(credentials: { username: string, password: string }): Observable<any> {
    return this.http.post(`${this.APIURL}/login`, credentials).pipe(
      tap((response: any) => {
        this.currentUser = response;
        localStorage.setItem('currentUser', JSON.stringify(response));
      })
    );
  }

  register(userData: any): Observable<any> {
    const headers = new HttpHeaders({
      'X-User-Role': this.currentUser?.role || ''
    });
    return this.http.post(`${this.APIURL}/register`, userData, { headers });
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  getCurrentUser(): any {
    return this.currentUser;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  isHospitalStaff(): boolean {
    return this.currentUser?.role === 'HOSPITAL_STAFF';
  }

  isDoctor(): boolean {
    return this.currentUser?.role === 'DOCTOR';
  }
}
