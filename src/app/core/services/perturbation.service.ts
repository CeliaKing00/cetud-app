import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Perturbation } from '../../shared/models/perturbation.model';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class PerturbationService {
  constructor(private http: HttpClient) {}

  getActives(): Observable<Perturbation[]> {
    return this.http.get<Perturbation[]>(`${API}/perturbations?active=true`);
  }
}
