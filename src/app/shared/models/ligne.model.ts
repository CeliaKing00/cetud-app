export type ModeTransport = 'BRT' | 'TER' | 'Bus' | 'Car rapide';

export interface Ligne {
  id: string;
  numero: string;
  nom: string;
  mode: ModeTransport;
  couleur: string;
  actif: boolean;
}
