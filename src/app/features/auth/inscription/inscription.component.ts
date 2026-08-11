import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.scss',
})
export class InscriptionComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  nom = signal('');
  email = signal('');
  password = signal('');
  role = signal<'admin' | 'voyageur'>('voyageur');
  erreur = signal<string | null>(null);
  envoi = signal(false);

  sInscrire(): void {
    this.erreur.set(null);
    this.envoi.set(true);

    this.auth
      .register({ nom: this.nom(), email: this.email(), password: this.password(), role: this.role() })
      .subscribe({
        next: () => this.router.navigateByUrl('/lignes'),
        error: () => {
          this.erreur.set("Impossible de créer le compte. Cet email est peut-être déjà utilisé.");
          this.envoi.set(false);
        },
      });
  }
}
