/**
 * Serviço REST de autenticação e perfil.
 */
import { UserProfile } from '@/models/UserProfile';
import type { AuthResponse } from '@/types/api.types';
import type { ApiResponse } from '@/types/api.types';
import type {
  LoginCredentials,
  RegisterPayload,
  UserDTO,
} from '@/types/user.types';
import { api } from './api';

export interface AuthResult {
  token: string;
  user: UserProfile;
}

class AuthService {
  /** POST /auth/login */
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    return { token: data.token, user: new UserProfile(data.user) };
  }

  /** POST /auth/register */
  async register(payload: RegisterPayload): Promise<AuthResult> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return { token: data.token, user: new UserProfile(data.user) };
  }

  /** GET /users/me */
  async getProfile(): Promise<UserProfile> {
    const { data } = await api.get<ApiResponse<UserDTO>>('/users/me');
    return new UserProfile(data.data);
  }

  /** PATCH /users/me */
  async updateProfile(patch: Partial<UserDTO>): Promise<UserProfile> {
    const { data } = await api.patch<ApiResponse<UserDTO>>('/users/me', patch);
    return new UserProfile(data.data);
  }
}

export const authService = new AuthService();
