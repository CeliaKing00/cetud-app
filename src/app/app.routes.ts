import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'lignes', pathMatch: 'full' },
  {
    path: 'lignes',
    loadComponent: () =>
      import('./features/lignes/lignes-list/lignes-list.component').then((m) => m.LignesListComponent),
  },
  {
    path: 'lignes/:id',
    loadComponent: () =>
      import('./features/lignes/ligne-detail/ligne-detail.component').then((m) => m.LigneDetailComponent),
  },
  {
    path: 'carte',
    loadComponent: () => import('./features/carte/carte.component').then((m) => m.CarteComponent),
  },
  {
    path: 'itineraire',
    loadComponent: () =>
      import('./features/itineraire/itineraire.component').then((m) => m.ItineraireComponent),
    canActivate: [authGuard],
  },
  {
    path: 'billets',
    loadComponent: () =>
      import('./features/billets/mes-billets/mes-billets.component').then((m) => m.MesBilletsComponent),
    canActivate: [authGuard],
  },
  {
    path: 'connexion',
    loadComponent: () =>
      import('./features/auth/connexion/connexion.component').then((m) => m.ConnexionComponent),
  },
  {
    path: 'inscription',
    loadComponent: () =>
      import('./features/auth/inscription/inscription.component').then((m) => m.InscriptionComponent),
  },
  { path: '**', redirectTo: 'lignes' },
];
