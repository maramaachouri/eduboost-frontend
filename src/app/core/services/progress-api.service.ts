import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProgressApiService {
  constructor(private api: ApiService) {}

  createProgress(data: { course_id: number; chapter_id?: number; video_id?: number; completed?: boolean }): Observable<any> {
    return this.api.post('/progress', data);
  }

  getMyProgress(): Observable<any[]> {
    return this.api.get('/progress/me');
  }
}
