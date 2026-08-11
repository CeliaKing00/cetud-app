import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ArretService } from '../../core/services/arret.service';
import { ItineraireService, ResultatItineraire } from '../../core/services/itineraire.service';
import { Arret } from '../../shared/models/arret.model';

@Component({
  selector: 'app-itineraire',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './itineraire.component.html',
  styleUrl: './itineraire.component.scss',
})
export class ItineraireComponent {
  private arretService = inject(ArretService);
  private itineraireService = inject(ItineraireService);

  arrets = signal<Arret[]>([]);
  depart = signal<string>('');
  arrivee = signal<string>('');
  resultat = signal<ResultatItineraire | null | undefined>(undefined); // undefined = pas encore cherché
  recherche = signal(false);

  constructor() {
    this.arretService.getAll().subscribe((a) => this.arrets.set(a));
  }

  lancerRecherche(): void {
    if (!this.depart() || !this.arrivee() || this.depart() === this.arrivee()) return;

    this.recherche.set(true);
    this.itineraireService.rechercher(this.depart(), this.arrivee()).subscribe((res) => {
      this.resultat.set(res);
      this.recherche.set(false);
    });
  }

  formaterDistance(metres: number): string {
    return metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`;
  }
}
