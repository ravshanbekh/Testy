import type { ApiResponse } from '../types/api';
import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const json: ApiResponse<AuthResponse> = await response.json();
    if (!response.ok || json.statusCode >= 400) {
      throw new Error(json.message || 'Kirishda xatolik yuz berdi');
    }

    this.setSession(json.data);
    return json.data;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const json: ApiResponse<AuthResponse> = await response.json();
    if (!response.ok || json.statusCode >= 400) {
      throw new Error(json.message || "Ro'yxatdan o'tishda xatolik yuz berdi");
    }

    this.setSession(json.data);
    return json.data;
  },

  async getMe(): Promise<User> {
    const token = this.getToken();
    if (!token) throw new Error('Token topilmadi');

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const json: ApiResponse<User> = await response.json();
    if (!response.ok || json.statusCode >= 400) {
      this.logout();
      throw new Error(json.message || 'Sessiya eskirgan');
    }

    localStorage.setItem('user', JSON.stringify(json.data));
    return json.data;
  },

  setSession(authData: AuthResponse): void {
    localStorage.setItem('token', authData.token);
    localStorage.setItem('user', JSON.stringify(authData.user));
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
