import { HttpClient, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthResponse } from '@auth/interfaces/auth-response.interface';
import { User } from '@auth/interfaces/user.interface';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';
const baseUrl = environment.baseUrl;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _authStatus = signal<AuthStatus>('checking');
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(localStorage.getItem('token'));

  private http = inject(HttpClient);

  checkStatusResource = rxResource({
    stream: () => this.checkStatus(),
  });

  authStatus = computed<AuthStatus>(() => {
    if (this._authStatus() === 'checking') {
      return 'checking';
    }
    if (this._user()) {
      return 'authenticated';
    }
    return 'not-authenticated';
  });

  user = computed<User | null>(() => {
    return this._user();
  });

  token = computed<string | null>(() => {
    return this._token();
  });
  isAdmin= computed(()=>{
    return this._user()?.roles.includes('admin') ?? false;
  })

  login(email: string, password: string): Observable<boolean> {
    return this.http
      .post<AuthResponse>(`${baseUrl}/auth/login`, {
        email,
        password,
      })
      .pipe(
        map((response) => {
          return this.handleLoginSuccess(response);
        }),
        catchError((error) => this.handleLogout(error))
      );
  }

  register(fullName: string, email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${baseUrl}/auth/register`, {
        fullName,
        email,
        password,
      })
      .pipe(
        map((response) => {
          return this.handleLoginSuccess(response);
        }),
        catchError((error) => this.handleLogout(error))
      );
  }

  checkStatus(): Observable<boolean> {
    const token = localStorage.getItem('token');
    if (!token) {
      this.logout();
      return of(false);
    }

    return this.http.get<AuthResponse>(`${baseUrl}/auth/check-status`).pipe(
      map((response) => {
        return this.handleLoginSuccess(response);
      }),
      catchError((error) => this.handleLogout(error))
    );
  }

  checkRoleUser(role:string){
    console.log(role, this.user()?.roles)
    return this.user()?.roles.includes(role) ?? false;
  }

  logout() {
    this._user.set(null);
    this._token.set(null);
    this._authStatus.set('not-authenticated');
    localStorage.removeItem('token');
  }

  private handleLoginSuccess(response: AuthResponse) {
    this._authStatus.set('authenticated');
    this._user.set(response.user);
    this._token.set(response.token);
    localStorage.setItem('token', response.token);
    return true;
  }

  private handleLogout(error: any) {
    this.logout();
    return of(false);
  }
}
