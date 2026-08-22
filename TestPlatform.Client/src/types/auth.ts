export interface User {
  id: string;
  fullName: string;
  username: string;
  role: 'Admin' | 'Student' | string;
  createdAt: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  fullName: string;
  username: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
