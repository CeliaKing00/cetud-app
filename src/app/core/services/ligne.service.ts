import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ligne } from '../../shared/models/ligne.model';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class LigneService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Ligne[]> {
    return this.http.get<Ligne[]>(`${API}/lignes`);
  }

  getById(id: string): Observable<Ligne> {
    return this.http.get<Ligne>(`${API}/lignes/${id}`);
  }
}
