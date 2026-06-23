import type { DietaryOption } from '@/types/establishment.types';
import type { RestaurantProfileDTO, UserDTO, UserRole } from '@/types/user.types';

/**
 * Perfil do usuário — classe de domínio (POO) com estado mutável encapsulado.
 *
 * Favoritos e preferências são mantidos privados; as mutações ocorrem por
 * métodos (`toggleFavorite`, `setDietaryPreferences`) que preservam invariantes
 * (ex.: sem IDs duplicados).
 */
export class UserProfile {
  private readonly _id: string;
  private _name: string;
  private readonly _email: string;
  private readonly _role: UserRole;
  private _avatarUrl?: string;
  private _favoriteIds: Set<string>;
  private _dietaryPreferences: Set<DietaryOption>;
  private readonly _reviewsCount: number;
  private readonly _registeredCount: number;
  private readonly _restaurant?: RestaurantProfileDTO;

  constructor(data: UserDTO) {
    this._id = data.id;
    this._name = data.name;
    this._email = data.email;
    this._role = data.role ?? 'consumer';
    this._avatarUrl = data.avatarUrl;
    this._favoriteIds = new Set(data.favoriteIds);
    this._dietaryPreferences = new Set(data.dietaryPreferences);
    this._reviewsCount = data.reviewsCount;
    this._registeredCount = data.registeredCount;
    this._restaurant = data.restaurant;
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get email(): string {
    return this._email;
  }

  get role(): UserRole {
    return this._role;
  }

  /** Indica se o usuário é um dono de restaurante. */
  get isRestaurant(): boolean {
    return this._role === 'restaurant';
  }

  /** Dados do restaurante (apenas para `role === 'restaurant'`). */
  get restaurant(): RestaurantProfileDTO | undefined {
    return this._restaurant;
  }

  get avatarUrl(): string | undefined {
    return this._avatarUrl;
  }

  get reviewsCount(): number {
    return this._reviewsCount;
  }

  get registeredCount(): number {
    return this._registeredCount;
  }

  get favoritesCount(): number {
    return this._favoriteIds.size;
  }

  /** Cópia defensiva dos IDs favoritados. */
  get favoriteIds(): string[] {
    return [...this._favoriteIds];
  }

  /** Cópia defensiva das preferências alimentares. */
  get dietaryPreferences(): DietaryOption[] {
    return [...this._dietaryPreferences];
  }

  /** Iniciais para fallback de avatar. */
  get initials(): string {
    return this._name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  /** Alterna o estado de favorito de um estabelecimento. */
  toggleFavorite(establishmentId: string): void {
    if (this._favoriteIds.has(establishmentId)) {
      this._favoriteIds.delete(establishmentId);
    } else {
      this._favoriteIds.add(establishmentId);
    }
  }

  /** Indica se o estabelecimento está favoritado. */
  hasFavorited(id: string): boolean {
    return this._favoriteIds.has(id);
  }

  /** Substitui as preferências alimentares. */
  setDietaryPreferences(options: DietaryOption[]): void {
    this._dietaryPreferences = new Set(options);
  }

  /**
   * Atualiza os dados editáveis do perfil (nome e foto). Campos omitidos
   * permanecem inalterados; um nome só em branco é ignorado.
   */
  setProfile(data: { name?: string; avatarUrl?: string }): void {
    if (data.name !== undefined && data.name.trim()) {
      this._name = data.name.trim();
    }
    if (data.avatarUrl !== undefined) {
      this._avatarUrl = data.avatarUrl.trim() || undefined;
    }
  }

  /** Indica se o usuário tem uma preferência alimentar. */
  hasDietaryPreference(option: DietaryOption): boolean {
    return this._dietaryPreferences.has(option);
  }

  /** Serializa de volta para DTO (ex.: persistência / API). */
  toDTO(): UserDTO {
    return {
      id: this._id,
      name: this._name,
      email: this._email,
      role: this._role,
      avatarUrl: this._avatarUrl,
      favoriteIds: this.favoriteIds,
      dietaryPreferences: this.dietaryPreferences,
      reviewsCount: this._reviewsCount,
      registeredCount: this._registeredCount,
      restaurant: this._restaurant,
    };
  }
}
