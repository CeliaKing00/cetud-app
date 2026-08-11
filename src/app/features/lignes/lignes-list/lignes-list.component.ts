import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LigneService } from '../../../core/services/ligne.service';
import { Ligne } from '../../../shared/models/ligne.model';

@Component({
  selector: 'app-lignes-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './lignes-list.component.html',
  styleUrl: './lignes-list.component.scss',
})
export class LignesListComponent {
  private ligneService = inject(LigneService);

  lignes = signal<Ligne[]>([]);
  chargement = signal(true);

  constructor() {
    this.ligneService.getAll().subscribe((lignes) => {
      this.lignes.set(lignes.filter((l) => l.actif));
      this.chargement.set(false);
    });
  }
}
