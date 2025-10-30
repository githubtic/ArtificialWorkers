import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface PostRecord {
  id: string;
  content: string;
  facebookPostId: string;
  timestamp: string;
}

import { environment } from './environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private backendUrl = environment.backendApiUrl;
  private adminKey = environment.adminApiKey;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (this.adminKey) {
      headers = headers.set('x-admin-key', this.adminKey);
    }
    return headers;
  }

  getPostHistory(): Observable<PostRecord[]> {
    const url = `${this.backendUrl}/posts`;
    return this.http.get<PostRecord[]>(url, { headers: this.getHeaders() }).pipe(
      catchError(err => {
        return throwError(() => new Error('Failed to load post history'));
      })
    );
  }

  triggerPost(): Observable<void> {
    const url = `${this.backendUrl}/trigger`;
    return this.http.post<void>(url, {}, { headers: this.getHeaders() }).pipe(
      catchError(err => {
        return throwError(() => new Error('Failed to trigger new post'));
      })
    );
  }
}
