/**
 * Tipos de domínio relacionados ao usuário, autenticação e avaliações.
 */
import type { DietaryOption } from './establishment.types';

/** Papel do usuário: consumidor comum ou dono de restaurante. */
export type UserRole = 'consumer' | 'restaurant';

/** Dados do restaurante associado a um usuário do tipo `restaurant`. */
export interface RestaurantProfileDTO {
  restaurantName: string;
  address: string;
  phone: string;
  dietaryOptions: DietaryOption[];
}

/** Usuário (DTO cru vindo da API / mock). */
export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  favoriteIds: string[];
  dietaryPreferences: DietaryOption[];
  reviewsCount: number;
  registeredCount: number;
  /** Presente apenas quando `role === 'restaurant'`. */
  restaurant?: RestaurantProfileDTO;
}

/** Avaliação de um estabelecimento (DTO cru). */
export interface ReviewDTO {
  id: string;
  establishmentId: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string;
  rating: number; // 1..5
  comment?: string;
  createdAt: string; // ISO 8601
}

/** Payload de submissão de avaliação (POST /establishments/:id/reviews). */
export interface ReviewPayload {
  establishmentId: string;
  rating: number;
  comment?: string;
}

/** Credenciais de login. */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Payload de registro de novo usuário. */
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  /** Obrigatório quando `role === 'restaurant'`. */
  restaurant?: RestaurantProfileDTO;
}
