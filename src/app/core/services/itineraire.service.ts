import { Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { Arret } from '../../shared/models/arret.model';
import { Ligne } from '../../shared/models/ligne.model';
import { LigneService } from './ligne.service';
import { ArretService } from './arret.service';

export type ModeCorrespondance = 'a_pied' | 'taxi';

export interface EtapeTrajet {
  type: 'trajet';
  ligne: Ligne;
  depart: Arret;
  arrivee: Arret;
}

export interface EtapeCorrespondance {
  type: 'correspondance';
  depart: Arret;
  arrivee: Arret;
  distanceMetres: number;
  mode: ModeCorrespondance;
}

export type Etape = EtapeTrajet | EtapeCorrespondance;

export interface ResultatItineraire {
  etapes: Etape[];
  nbCorrespondances: number;
  /**
   * true si aucun itinéraire direct (arrêts de correspondance strictement
   * identiques) n'existait, et qu'il s'agit d'une proposition alternative
   * calculée à partir des arrêts les plus proches.
   */
  approximatif: boolean;
}

/** Au-delà de cette distance, une correspondance n'est plus réaliste à pied. */
const SEUIL_A_PIED_METRES = 800;
/** Au-delà, on ne propose plus rien : trop loin même en taxi/moto-taxi. */
const SEUIL_TAXI_METRES = 5000;

type DescripteurVoisin =
  | { arret: Arret; type: 'trajet'; ligne: Ligne }
  | { arret: Arret; type: 'correspondance'; distanceMetres: number; mode: ModeCorrespondance };

/**
 * Calcule un itinéraire entre deux arrêts à partir des lignes actives.
 *
 * La recherche se fait en plusieurs passes, du plus strict au plus large :
 *  1) correspondances gratuites uniquement (même ligne, ou arrêts de même nom) ;
 *  2) + correspondances à pied jusqu'à 800 m si la passe 1 échoue ;
 *  3) + correspondances possibles en taxi/moto-taxi jusqu'à 5 km si la passe 2 échoue.
 *
 * Dès qu'une passe trouve un chemin, on le retourne : c'est donc toujours le
 * chemin le plus simple/réaliste possible. Si même la passe 3 échoue, il n'y
 * a réellement aucune façon de relier les deux arrêts avec le réseau actuel.
 */
@Injectable({ providedIn: 'root' })
export class ItineraireService {
  constructor(private ligneService: LigneService, private arretService: ArretService) {}

  rechercher(arretDepartId: string, arretArriveeId: string): Observable<ResultatItineraire | null> {
    return forkJoin({
      lignes: this.ligneService.getAll(),
      arrets: this.arretService.getAll(),
    }).pipe(
      map(({ lignes, arrets }) => this.rechercherParPasses(arretDepartId, arretArriveeId, lignes, arrets)),
    );
  }

  private rechercherParPasses(
    depId: string,
    arrId: string,
    lignes: Ligne[],
    arrets: Arret[],
  ): ResultatItineraire | null {
    const seuils = [0, SEUIL_A_PIED_METRES, SEUIL_TAXI_METRES];

    for (const seuil of seuils) {
      const chemin = this.calculer(depId, arrId, lignes, arrets, seuil);
      if (chemin) {
        return {
          etapes: chemin,
          nbCorrespondances: chemin.filter((e) => e.type === 'correspondance').length,
          approximatif: seuil > 0,
        };
      }
    }

    return null;
  }

  private calculer(
    depId: string,
    arrId: string,
    lignes: Ligne[],
    arrets: Arret[],
    seuilMetres: number,
  ): Etape[] | null {
    const lignesActives = lignes.filter((l) => l.actif);
    const arretsById = new Map(arrets.map((a) => [a.id, a]));

    if (!arretsById.has(depId) || !arretsById.has(arrId)) return null;
    if (depId === arrId) return [];

    type Noeud = { arretId: string; etapes: Etape[] };
    const file: Noeud[] = [{ arretId: depId, etapes: [] }];
    const visites = new Set<string>([depId]);

    while (file.length > 0) {
      const courant = file.shift()!;
      if (courant.arretId === arrId) return courant.etapes;

      const arretCourant = arretsById.get(courant.arretId)!;
      const voisins = this.voisinsDe(arretCourant, lignesActives, arretsById, seuilMetres);

      for (const voisin of voisins) {
        if (visites.has(voisin.arret.id)) continue;
        visites.add(voisin.arret.id);

        const etape: Etape =
          voisin.type === 'trajet'
            ? { type: 'trajet', ligne: voisin.ligne, depart: arretCourant, arrivee: voisin.arret }
            : {
                type: 'correspondance',
                depart: arretCourant,
                arrivee: voisin.arret,
                distanceMetres: voisin.distanceMetres,
                mode: voisin.mode,
              };

        file.push({ arretId: voisin.arret.id, etapes: [...courant.etapes, etape] });
      }
    }

    return null;
  }

  private voisinsDe(
    arret: Arret,
    lignes: Ligne[],
    arretsById: Map<string, Arret>,
    seuilMetres: number,
  ): DescripteurVoisin[] {
    const resultats: DescripteurVoisin[] = [];
    const tousLesArrets = Array.from(arretsById.values());

    // 1) autres arrêts desservis par la même ligne (un seul saut, quel que soit l'ordre réel)
    const ligneCourante = lignes.find((l) => l.id === arret.ligneId);
    if (ligneCourante) {
      for (const autre of tousLesArrets) {
        if (autre.id !== arret.id && autre.ligneId === arret.ligneId) {
          resultats.push({ arret: autre, type: 'trajet', ligne: ligneCourante });
        }
      }
    }

    // 2) correspondances vers une ligne différente : gratuites si même nom,
    //    sinon selon la distance à vol d'oiseau, plafonnée par `seuilMetres`.
    for (const autre of tousLesArrets) {
      if (autre.id === arret.id || autre.ligneId === arret.ligneId) continue;
      if (!lignes.some((l) => l.id === autre.ligneId)) continue;

      const memeNom = autre.nom === arret.nom;
      const distance = memeNom ? 0 : this.distanceMetres(arret, autre);

      if (!memeNom && distance > seuilMetres) continue;

      resultats.push({
        arret: autre,
        type: 'correspondance',
        distanceMetres: Math.round(distance),
        mode: distance <= SEUIL_A_PIED_METRES ? 'a_pied' : 'taxi',
      });
    }

    return resultats;
  }

  private distanceMetres(a: Arret, b: Arret): number {
    const R = 6371000;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
}
