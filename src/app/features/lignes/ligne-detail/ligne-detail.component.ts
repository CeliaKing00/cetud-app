import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LigneService } from '../../../core/services/ligne.service';
import { ArretService } from '../../../core/services/arret.service';
import { HoraireService } from '../../../core/services/horaire.service';
import { BilletService } from '../../../core/services/billet.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  HoraireEstimationService,
  PassageEstime,
} from '../../../core/services/horaire-estimation.service';
import { Ligne } from '../../../shared/models/ligne.model';
import { Arret } from '../../../shared/models/arret.model';
import { Horaire } from '../../../shared/models/horaire.model';

@Component({
  selector: 'app-ligne-detail',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './ligne-detail.component.html',
  styleUrl: './ligne-detail.component.scss',
})
export class LigneDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ligneService = inject(LigneService);
  private arretService = inject(ArretService);
  private horaireService = inject(HoraireService);
  private billetService = inject(BilletService);
  private estimation = inject(HoraireEstimationService);
  auth = inject(AuthService);

  ligne = signal<Ligne | null>(null);
  arrets = signal<Arret[]>([]);
  horaires = signal<Horaire[]>([]);
  chargement = signal(true);
  reservationEnCours = signal<string | null>(null); // clé "arretId-heure" du bouton cliqué
  messageReservation = signal<string | null>(null);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id')!;
    forkJoin({
      ligne: this.ligneService.getById(id),
      arrets: this.arretService.getByLigne(id),
      horaires: this.horaireService.getByLigne(id),
    }).subscribe(({ ligne, arrets, horaires }) => {
      this.ligne.set(ligne);
      this.arrets.set(arrets);
      this.horaires.set(horaires);
      this.chargement.set(false);
    });
  }

  /** Estimation des prochains passages sur les 7 prochains jours, à partir des gabarits horaires. */
  prochainsPassages(arretId: string): PassageEstime[] {
    return this.estimation.estimerProchainsPassages(this.horaires(), arretId, 7, 5);
  }

  reserver(arret: Arret, passage: PassageEstime): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/connexion'], { queryParams: { redirect: this.router.url } });
      return;
    }

    const cle = `${arret.id}-${passage.date.toISOString()}`;
    this.reservationEnCours.set(cle);
    this.messageReservation.set(null);

    this.billetService
      .reserver({
        ligneId: this.ligne()!.id,
        arretId: arret.id,
        dateVoyage: this.versDateTexte(passage.date),
        heureVoyage: this.versHeureTexte(passage.date),
        statut: 'confirme',
      })
      .subscribe({
        next: () => {
          this.messageReservation.set(`Billet réservé pour ${arret.nom} — retrouvez-le dans "Mes billets".`);
          this.reservationEnCours.set(null);
        },
        error: () => {
          this.messageReservation.set('La réservation a échoué. Réessayez.');
          this.reservationEnCours.set(null);
        },
      });
  }

  private versDateTexte(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private versHeureTexte(date: Date): string {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}
