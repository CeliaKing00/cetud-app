export interface Perturbation {
  id: string;
  ligneId: string;
  type: string; // "Travaux" | "Retard" | "Incident" ...
  message: string;
  active: boolean;
}
