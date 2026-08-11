import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, Credentials, RegisterPayload, User } from '../../shared/models/user.model';

const API = 'http://localhost:3000';
const TOKEN_KEY = 'cetud_token';
const USER_KEY = 'cetud_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // signal interne + exposition en lecture seule
  private readonly _currentUser = signal<User | null>(this.readStoredUser());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  constructor(private http: HttpClient) {}

  login(credentials: Credentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/login`, credentials).pipe(
      tap((res) => this.persistSession(res)),
    );
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/register`, payload).pipe(
      tap((res) => this.persistSession(res)),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._currentUser.set(res.user);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
