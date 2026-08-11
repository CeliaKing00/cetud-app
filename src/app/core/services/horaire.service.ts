import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Horaire } from '../../shared/models/horaire.model';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class HoraireService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Horaire[]> {
    return this.http.get<Horaire[]>(`${API}/horaires`);
  }

  getByLigne(ligneId: string): Observable<Horaire[]> {
    return this.http.get<Horaire[]>(`${API}/horaires?ligneId=${ligneId}`);
  }
}
