export type StatutBillet = 'confirme' | 'reporte' | 'annule';

export interface Billet {
  id: string;
  userId: string;
  ligneId: string;
  arretId: string;
  /** Date du voyage, format "YYYY-MM-DD". */
  dateVoyage: string;
  /** Heure du voyage, format "HH:mm". */
  heureVoyage: string;
  statut: StatutBillet;
}

export interface NouveauBillet {
  ligneId: string;
  arretId: string;
  dateVoyage: string;
  heureVoyage: string;
  statut: StatutBillet;
}
