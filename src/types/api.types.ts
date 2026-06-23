/**
 * Tipos de contrato da camada REST (requests/responses).
 */
import type { DietaryOption, EstablishmentDTO } from './establishment.types';
import type { UserDTO } from './user.types';

/** Envelope genérico de resposta da API. */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/** Resposta paginada. */
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

/** Query de busca de estabelecimentos próximos. */
export interface NearbyQuery {
  lat: number;
  lng: number;
  radius?: number; // km
  dietary?: DietaryOption[];
  search?: string;
  page?: number;
  pageSize?: number;
}

/** Resposta de autenticação (login/register). */
export interface AuthResponse {
  token: string;
  user: UserDTO;
}

/** Lista paginada de estabelecimentos. */
export type EstablishmentListResponse = PaginatedResponse<EstablishmentDTO>;

/** Erro normalizado da API consumido pela UI. */
export interface ApiError {
  status: number;
  message: string;
  code?: string;
}
