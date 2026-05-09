import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CoursesApiService {
  constructor(private api: ApiService) {}

  getCourses(): Observable<any[]> {
    return this.api.get('/courses');
  }

  searchCourses(query: string): Observable<any[]> {
    return this.api.get(`/courses/search?query=${encodeURIComponent(query)}`);
  }

  getCourseChapters(courseId: number): Observable<any[]> {
    return this.api.get(`/courses/${courseId}/chapters`);
  }

  getChapterVideos(chapterId: number): Observable<any[]> {
    return this.api.get(`/chapters/${chapterId}/videos`);
  }

  getChapterQuiz(chapterId: number): Observable<any> {
    return this.api.get(`/chapters/${chapterId}/quiz`);
  }

  getVideoById(videoId: number): Observable<any> {
    return this.api.get(`/videos/${videoId}`);
  }
}
