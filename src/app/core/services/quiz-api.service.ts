import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class QuizApiService {
  constructor(private api: ApiService) {}

  getQuizzes(): Observable<any[]> {
    return this.api.get('/quiz');
  }

  getQuizResults(quizId: number): Observable<any[]> {
    return this.api.get(`/quiz/${quizId}/results`);
  }

  submitResult(data: { quiz_id: number; score: number; answers?: any }): Observable<any> {
    return this.api.post('/quiz-results', data);
  }

  getMyResults(): Observable<any[]> {
    return this.api.get('/quiz-results/me');
  }
}
