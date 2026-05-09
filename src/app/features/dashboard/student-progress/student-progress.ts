import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { AuthService } from '../../../core/services/auth';
import { ProgressApiService } from '../../../core/services/progress-api.service';
import { QuizApiService } from '../../../core/services/quiz-api.service';
import { CoursesApiService } from '../../../core/services/courses-api.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-student-progress',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './student-progress.html',
  styleUrls: ['./student-progress.css']
})
export class StudentProgressComponent implements OnInit {
  progressList: any[] = [];
  quizHistory: any[] = [
    { course: 'Python Programming',      quiz: 'Python Basics Quiz',      score: 85, total: 4, date: '10 Mar 2026', passed: true  },
    { course: 'Introduction to Maths',   quiz: 'Numbers & Algebra Quiz',  score: 70, total: 3, date: '08 Mar 2026', passed: true  },
    { course: 'Web Design with CSS',     quiz: 'Selectors & Flexbox Quiz',score: 55, total: 3, date: '06 Mar 2026', passed: false },
    { course: 'Introduction to Maths',   quiz: 'Geometry & Calculus Quiz',score: 90, total: 2, date: '04 Mar 2026', passed: true  },
    { course: 'Digital Marketing',       quiz: 'Marketing Fundamentals',  score: 80, total: 2, date: '02 Mar 2026', passed: true  },
  ];
  private progressMap: Record<number, number> = { 1: 72, 2: 45, 3: 88, 4: 30, 5: 60, 6: 15 };
  avgScore = 0;
  avgProgress = 0;
  completedCount = 0;
  loading = true;

  constructor(
    private cs: CourseService,
    private auth: AuthService,
    private progressApi: ProgressApiService,
    private quizApi: QuizApiService,
    private coursesApi: CoursesApiService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    // Load quiz results from backend
    this.quizApi.getMyResults().pipe(catchError(() => of(null))).subscribe(results => {
      if (results && results.length > 0) {
        this.quizHistory = results.map((r: any) => ({
          course: r.course_title || r.course?.title || 'Cours',
          quiz: r.quiz_title || r.quiz?.title || 'Quiz',
          score: r.score || 0,
          total: r.total_questions || 0,
          date: r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR') : '',
          passed: (r.score || 0) >= 50
        }));
        this.avgScore = Math.round(this.quizHistory.reduce((s, q) => s + q.score, 0) / this.quizHistory.length);
      } else {
        this.avgScore = Math.round(this.quizHistory.reduce((s, q) => s + q.score, 0) / this.quizHistory.length);
      }
    });

    // Load progress from backend
    this.progressApi.getMyProgress().pipe(catchError(() => of(null))).subscribe(progress => {
      // Load courses from backend or local
      this.coursesApi.getCourses().pipe(catchError(() => of(null))).subscribe(apiCourses => {
        const courses = (apiCourses && apiCourses.length > 0) ? apiCourses : this.cs.list();
        this.buildProgressList(courses, progress);
        this.loading = false;
      });
    });
  }

  buildProgressList(courses: any[], apiProgress: any[] | null) {
    this.progressList = courses.map((c: any) => {
      let prog = this.progressMap[c.id] ?? 0;
      if (apiProgress) {
        const found = apiProgress.find((p: any) => p.course_id === c.id);
        if (found) prog = found.progress_percent || found.progress || prog;
      }
      return {
        ...c,
        progress: prog,
        risk: this.cs.calcRisk(prog),
        rec: this.cs.recommendationFor(prog),
      };
    });
    if (this.progressList.length) {
      this.avgProgress = Math.round(this.progressList.reduce((s, p) => s + p.progress, 0) / this.progressList.length);
    }
    this.completedCount = this.progressList.filter(p => p.progress >= 100).length;
  }

  getRiskColor(risk: string) { return risk === 'high' ? '#ef4444' : risk === 'medium' ? '#f59e0b' : '#10b981'; }
  getScoreColor(s: number) { return s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444'; }
  goToCourse(id: number) { this.router.navigate(['/courses', id]); }
}
