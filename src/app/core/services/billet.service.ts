import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Billet, NouveauBillet } from '../../shared/models/billet.model';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class BilletService {
  constructor(private http: HttpClient) {}

  /**
   * json-server-auth filtre automatiquement cette ressource (route "600")
   * par le `userId` déduit du token JWT envoyé par l'intercepteur : chaque
   * voyageur ne voit et ne modifie que ses propres billets.
   */
  mesBillets(): Observable<Billet[]> {
    return this.http.get<Billet[]>(`${API}/billets`);
  }

  reserver(payload: NouveauBillet): Observable<Billet> {
    return this.http.post<Billet>(`${API}/billets`, payload);
  }

  /** Annulation en cas d'imprévu : le billet reste tracé, mais n'est plus valable. */
  annuler(id: string): Observable<Billet> {
    return this.http.patch<Billet>(`${API}/billets/${id}`, { statut: 'annule' });
  }

  /** Report à une nouvelle date/heure sans perdre l'historique du billet. */
  reporter(id: string, dateVoyage: string, heureVoyage: string): Observable<Billet> {
    return this.http.patch<Billet>(`${API}/billets/${id}`, {
      dateVoyage,
      heureVoyage,
      statut: 'reporte',
    });
  }
}
