import { Component, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email = '';
  password = '';
  message = '';
  showPassword = false;
  loading = false;
  private returnUrl = '/dashboard';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private auth: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    const q = this.route.snapshot.queryParams['returnUrl'];
    if (q) this.returnUrl = q;
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.message = '❌ Veuillez remplir tous les champs';
      return;
    }
    this.loading = true;
    this.message = '';

    // Try real backend first
    this.auth.loginApi(this.email, this.password).subscribe({
      next: (res) => {
        // Fetch user info after login
        this.auth.fetchCurrentUser().subscribe({
          next: (user) => {
            this.loading = false;
            if (user) {
              // Store normalized user
             const normalized = {
                id: user.id,
                name: user.username || user.email,
                email: user.email,
                role: user.type,
                avatar: (user.username || user.email).substring(0, 2).toUpperCase()
              };
              if (isPlatformBrowser(this.platformId)) {
                localStorage.setItem('user', JSON.stringify(normalized));
              }
              const role = normalized.role;
              if (role === 'admin') {
                this.router.navigateByUrl('/admin');
              } else {
                this.router.navigateByUrl(this.returnUrl || '/student/home');
              }
            }
          },
          error: () => {
            this.loading = false;
            this.router.navigateByUrl(this.returnUrl || '/student/home');
          }
        });
      },
      error: (err) => {
        this.loading = false;
        // Fallback to local auth if backend is down
        const ok = this.auth.login(this.email, this.password);
        if (ok) {
          const user = this.auth.getCurrentUser();
          if (user?.role === 'admin') {
            this.router.navigateByUrl('/admin');
          } else {
            this.router.navigateByUrl(this.returnUrl || '/student/home');
          }
        } else {
          this.message = '❌ Email ou mot de passe incorrect';
        }
      }
    });
  }
}
