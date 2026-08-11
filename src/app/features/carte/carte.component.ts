import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import * as L from 'leaflet';
import { forkJoin } from 'rxjs';
import { ArretService } from '../../core/services/arret.service';
import { LigneService } from '../../core/services/ligne.service';

@Component({
  selector: 'app-carte',
  standalone: true,
  templateUrl: './carte.component.html',
  styleUrl: './carte.component.scss',
})
export class CarteComponent implements AfterViewInit, OnDestroy {
  @ViewChild('carteEl') carteEl!: ElementRef<HTMLDivElement>;

  private arretService = inject(ArretService);
  private ligneService = inject(LigneService);
  private carte?: L.Map;

  ngAfterViewInit(): void {
    // Centré sur Dakar
    this.carte = L.map(this.carteEl.nativeElement).setView([14.716, -17.45], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(this.carte);

    forkJoin({
      arrets: this.arretService.getAll(),
      lignes: this.ligneService.getAll(),
    }).subscribe(({ arrets, lignes }) => {
      const couleurParLigne = new Map(lignes.map((l) => [l.id, l.couleur]));

      for (const arret of arrets) {
        const couleur = couleurParLigne.get(arret.ligneId) ?? '#E8A33D';
        L.circleMarker([arret.latitude, arret.longitude], {
          radius: 8,
          color: couleur,
          fillColor: couleur,
          fillOpacity: 0.85,
          weight: 2,
        })
          .addTo(this.carte!)
          .bindPopup(`<strong>${arret.nom}</strong>`);
      }
    });
  }

  ngOnDestroy(): void {
    this.carte?.remove();
  }
}
