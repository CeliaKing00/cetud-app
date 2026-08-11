import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.scss',
})
export class ConnexionComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = signal('');
  password = signal('');
  erreur = signal<string | null>(null);
  envoi = signal(false);

  seConnecter(): void {
    this.erreur.set(null);
    this.envoi.set(true);

    this.auth.login({ email: this.email(), password: this.password() }).subscribe({
      next: () => {
        const redirect = this.route.snapshot.queryParamMap.get('redirect') ?? '/lignes';
        this.router.navigateByUrl(redirect);
      },
      error: () => {
        this.erreur.set('Identifiants incorrects. Vérifiez votre email et votre mot de passe.');
        this.envoi.set(false);
      },
    });
  }
}
