export interface Horaire {
  id: string;
  ligneId: string;
  arretId: string;
  /** "Semaine" (lun-ven), "Week-end" (sam-dim), ou un jour précis ("Lundi", "Mardi", ...). */
  jour: string;
  /** Heure du premier passage, format "HH:mm". */
  heurePassage: string;
  /** Heure du dernier passage. Si absent, `heurePassage` est le seul passage connu. */
  dernierDepart?: string;
  /** Fréquence de passage en minutes entre `heurePassage` et `dernierDepart`. */
  frequenceMinutes?: number;
}
