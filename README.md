# CETUD — Système d'information voyageur

Projet Angular 20 (standalone, signals) + JSON Server, réalisé dans le cadre du projet final M1 EPF Africa.

## Installation

```bash
npm install
```

## Lancer l'API (JSON Server + auth JWT)

Dans un premier terminal :
```bash
npm run api
```
L'API sera disponible sur `http://localhost:3000`.

## Lancer l'application Angular

Dans un second terminal :
```bash
npm start
```
Puis ouvrez `http://localhost:4200`.

## Compte de test

Créez d'abord un compte via l'écran `/inscription`, ou directement via l'API :
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{ "email": "admin@cetud.sn", "password": "admin1234", "nom": "Admin CETUD", "role": "admin" }'
```
Ensuite connectez-vous depuis l'écran `/connexion` avec ces identifiants.

## Fonctionnalités

- Liste des lignes actives, tous modes confondus — BRT, TER, Bus, Car rapide (`/lignes`)
- Détail d'une ligne : arrêts, et **estimation des prochains passages sur les 7 prochains jours**, calculée côté Angular à partir d'un gabarit horaire (premier départ / dernier départ / fréquence) plutôt que d'un passage stocké par jour (`/lignes/:id`)
- Réservation d'un billet directement sur un passage estimé (connexion requise)
- **Mes billets** : annuler ou reporter un billet en cas d'imprévu, sans perdre l'historique (`/billets`, protégée par `authGuard`)
- Carte interactive Leaflet avec tous les arrêts, colorés par ligne (`/carte`)
- Recherche d'itinéraire avec calcul de correspondances par parcours en largeur (BFS) côté Angular (`/itineraire`, protégée par `authGuard`). Recherche en 3 passes : correspondance gratuite (même ligne / même arrêt) → à pied jusqu'à 800 m → en taxi/moto-taxi jusqu'à 5 km. Si aucun itinéraire direct n'existe, l'appli propose donc automatiquement une alternative plutôt que de dire simplement "aucun résultat"
- Bannière des perturbations actives affichée en permanence, en style "panneau de gare"
- Authentification JWT : connexion (`/connexion`) et inscription (`/inscription`), intercepteur HTTP qui injecte le token, guard sur les routes qui le nécessitent

## Structure

```
src/app/
  core/
    interceptors/auth.interceptor.ts   # injecte le token JWT sur chaque requête
    guards/auth.guard.ts               # protège /itineraire
    services/                          # un service par ressource + auth + itinéraire
                                        # + horaire-estimation.service.ts (extrapolation des passages)
  features/
    lignes/lignes-list                 # liste des lignes (badge de mode)
    lignes/ligne-detail                # détail + arrêts + passages estimés + réservation
    billets/mes-billets                # annuler / reporter un billet
    carte                              # carte Leaflet
    itineraire                         # recherche d'itinéraire avec correspondances
    perturbations                      # bannière d'alertes
    auth/connexion, auth/inscription   # authentification
  shared/models/                       # interfaces TypeScript
```

## Pistes d'amélioration (bonus)

- Mode hors-ligne (cache des données via un Service Worker Angular PWA)
- Pagination sur les listes si le volume de données augmente
- Historique des itinéraires recherchés par utilisateur connecté
- Notifications en temps réel des nouvelles perturbations (WebSocket)
