import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BilletService } from '../../../core/services/billet.service';
import { LigneService } from '../../../core/services/ligne.service';
import { ArretService } from '../../../core/services/arret.service';
import { Billet } from '../../../shared/models/billet.model';
import { Ligne } from '../../../shared/models/ligne.model';
import { Arret } from '../../../shared/models/arret.model';

interface BilletAffiche extends Billet {
  ligne?: Ligne;
  arret?: Arret;
}

@Component({
  selector: 'app-mes-billets',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './mes-billets.component.html',
  styleUrl: './mes-billets.component.scss',
})
export class MesBilletsComponent {
  private billetService = inject(BilletService);
  private ligneService = inject(LigneService);
  private arretService = inject(ArretService);

  billets = signal<BilletAffiche[]>([]);
  chargement = signal(true);

  // Formulaire de report, ouvert pour au plus un billet à la fois.
  billetEnReport = signal<string | null>(null);
  nouvelleDate = signal('');
  nouvelleHeure = signal('');

  actifs = computed(() => this.billets().filter((b) => b.statut !== 'annule'));
  annules = computed(() => this.billets().filter((b) => b.statut === 'annule'));

  constructor() {
    this.charger();
  }

  private charger(): void {
    this.chargement.set(true);
    forkJoin({
      billets: this.billetService.mesBillets(),
      lignes: this.ligneService.getAll(),
      arrets: this.arretService.getAll(),
    }).subscribe(({ billets, lignes, arrets }) => {
      const lignesById = new Map(lignes.map((l) => [l.id, l]));
      const arretsById = new Map(arrets.map((a) => [a.id, a]));

      const enrichis = billets
        .map((b) => ({ ...b, ligne: lignesById.get(b.ligneId), arret: arretsById.get(b.arretId) }))
        .sort((a, b) => (a.dateVoyage + a.heureVoyage).localeCompare(b.dateVoyage + b.heureVoyage));

      this.billets.set(enrichis);
      this.chargement.set(false);
    });
  }

  /** Pour un imprévu : le billet est annulé mais reste visible dans l'historique. */
  annuler(billet: BilletAffiche): void {
    this.billetService.annuler(billet.id).subscribe(() => this.charger());
  }

  ouvrirReport(billet: BilletAffiche): void {
    this.billetEnReport.set(billet.id);
    this.nouvelleDate.set(billet.dateVoyage);
    this.nouvelleHeure.set(billet.heureVoyage);
  }

  annulerReport(): void {
    this.billetEnReport.set(null);
  }

  confirmerReport(billet: BilletAffiche): void {
    if (!this.nouvelleDate() || !this.nouvelleHeure()) return;

    this.billetService.reporter(billet.id, this.nouvelleDate(), this.nouvelleHeure()).subscribe(() => {
      this.billetEnReport.set(null);
      this.charger();
    });
  }
}
