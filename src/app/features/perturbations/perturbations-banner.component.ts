import { Component, inject, signal } from '@angular/core';
import { PerturbationService } from '../../core/services/perturbation.service';
import { Perturbation } from '../../shared/models/perturbation.model';

@Component({
  selector: 'app-perturbations-banner',
  standalone: true,
  templateUrl: './perturbations-banner.component.html',
  styleUrl: './perturbations-banner.component.scss',
})
export class PerturbationsBannerComponent {
  private perturbationService = inject(PerturbationService);

  perturbations = signal<Perturbation[]>([]);
  masquee = signal(false);

  constructor() {
    this.perturbationService.getActives().subscribe((p) => this.perturbations.set(p));
  }

  fermer(): void {
    this.masquee.set(true);
  }
}
