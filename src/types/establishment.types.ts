/**
 * Tipos de domínio relacionados a estabelecimentos e seus cardápios.
 */

/** Restrições / opções alimentares suportadas pelo app. */
export type DietaryOption = 'gluten_free' | 'lactose_free' | 'dairy_free' | 'vegan';

/** Categoria do estabelecimento. */
export type EstablishmentType = 'restaurant' | 'bar' | 'cafe';

/** Coordenada geográfica simples. */
export interface GeoLocation {
  latitude: number;
  longitude: number;
}

/** Item do cardápio (DTO cru vindo da API / mock). */
export interface MenuItemDTO {
  id: string;
  name: string;
  description?: string;
  price: number;
  dietaryOptions: DietaryOption[];
  imageUrl?: string;
}

/** Estabelecimento (DTO cru vindo da API / mock). */
export interface EstablishmentDTO {
  id: string;
  name: string;
  type: EstablishmentType;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  dietaryOptions: DietaryOption[];
  rating: number;
  totalReviews: number;
  imageUrl?: string;
  menuItems: MenuItemDTO[];
}

/** Payload de criação de estabelecimento (POST /establishments). */
export interface CreateEstablishmentPayload {
  name: string;
  type: EstablishmentType;
  description: string;
  address: string;
  phone: string;
  dietaryOptions: DietaryOption[];
  menuItems: Array<Omit<MenuItemDTO, 'id'>>;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
}
