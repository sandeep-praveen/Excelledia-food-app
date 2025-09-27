import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { ApiResponse } from '../models/dish';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiUrl = 'https://mocki.io/v1/b041a74f-2bf2-44b3-b9ac-407e0c8f4de6';

  constructor(private http: HttpClient) { }

  getDishes(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(this.apiUrl);
  }

  // Mock authentication endpoints
  login(credentials: { username: string; password: string }): Observable<any> {
    // Mock login - replace with real API
    return of({
      success: true,
      user: { id: '1', username: credentials.username },
      token: 'mock-jwt-token'
    });
  }

  register(userData: { username: string; password: string; email: string }): Observable<any> {
    // Mock register - replace with real API
    return of({
      success: true,
      user: { id: '2', username: userData.username, email: userData.email }
    });
  }
}