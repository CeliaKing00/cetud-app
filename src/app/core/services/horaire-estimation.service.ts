import { Injectable } from '@angular/core';
import { Horaire } from '../../shared/models/horaire.model';

export interface PassageEstime {
  date: Date;
  horaireSource: Horaire;
}

/**
 * `db.json` ne stocke qu'un gabarit de service par arrêt (premier départ,
 * dernier départ, fréquence) plutôt qu'un passage par ligne pour chaque jour
 * de l'année — ce serait ingérable. Ce service EXTRAPOLE ce gabarit pour
 * estimer les prochains passages réels sur une longue période (par défaut
 * les 7 prochains jours), ce qui est le comportement attendu d'un vrai
 * système d'information voyageur.
 */
@Injectable({ providedIn: 'root' })
export class HoraireEstimationService {
  /** Retourne les `limite` prochains passages estimés pour un arrêt, triés chronologiquement. */
  estimerProchainsPassages(horaires: Horaire[], arretId: string, nbJours = 7, limite = 8): PassageEstime[] {
    const gabarits = horaires.filter((h) => h.arretId === arretId);
    const maintenant = new Date();
    const passages: PassageEstime[] = [];

    for (let offset = 0; offset < nbJours; offset++) {
      const jourCible = new Date(maintenant);
      jourCible.setDate(jourCible.getDate() + offset);

      for (const gabarit of gabarits) {
        if (!this.jourCorrespond(gabarit.jour, jourCible)) continue;

        for (const heure of this.genererHeures(gabarit)) {
          const date = this.combinerDateEtHeure(jourCible, heure);
          if (date.getTime() >= maintenant.getTime()) {
            passages.push({ date, horaireSource: gabarit });
          }
        }
      }
    }

    return passages.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, limite);
  }

  /** Développe un gabarit (premier départ → dernier départ, par pas de fréquence) en liste de "HH:mm". */
  private genererHeures(gabarit: Horaire): string[] {
    if (!gabarit.dernierDepart || !gabarit.frequenceMinutes) {
      return [gabarit.heurePassage];
    }

    const heures: string[] = [];
    let minutes = this.versMinutes(gabarit.heurePassage);
    const fin = this.versMinutes(gabarit.dernierDepart);

    while (minutes <= fin) {
      heures.push(this.versHeureTexte(minutes));
      minutes += gabarit.frequenceMinutes;
    }

    return heures;
  }

  private jourCorrespond(jourGabarit: string, date: Date): boolean {
    const jourSemaine = date.getDay(); // 0 = dimanche ... 6 = samedi

    switch (jourGabarit) {
      case 'Semaine':
        return jourSemaine >= 1 && jourSemaine <= 5;
      case 'Week-end':
        return jourSemaine === 0 || jourSemaine === 6;
      default: {
        const noms = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        return noms[jourSemaine] === jourGabarit;
      }
    }
  }

  private combinerDateEtHeure(jour: Date, heureTexte: string): Date {
    const [h, m] = heureTexte.split(':').map(Number);
    const resultat = new Date(jour);
    resultat.setHours(h, m, 0, 0);
    return resultat;
  }

  private versMinutes(heureTexte: string): number {
    const [h, m] = heureTexte.split(':').map(Number);
    return h * 60 + m;
  }

  private versHeureTexte(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
}
