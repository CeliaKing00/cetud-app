import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Arret } from '../../shared/models/arret.model';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class ArretService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Arret[]> {
    return this.http.get<Arret[]>(`${API}/arrets`);
  }

  getByLigne(ligneId: string): Observable<Arret[]> {
    return this.http.get<Arret[]>(`${API}/arrets?ligneId=${ligneId}`);
  }
}
