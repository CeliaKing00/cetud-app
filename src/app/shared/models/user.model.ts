export interface User {
  id?: string;
  email: string;
  nom: string;
  role: 'admin' | 'voyageur';
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends Credentials {
  nom: string;
  role: 'admin' | 'voyageur';
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
