import { DIETARY_META, DIETARY_ORDER } from '@/constants/dietary';
import type {
  DietaryOption,
  EstablishmentDTO,
  EstablishmentType,
  GeoLocation,
} from '@/types/establishment.types';
import { haversineDistance } from '@/utils/distance';
import { formatDistance, formatRating } from '@/utils/formatters';
import { MenuItem } from './MenuItem';

/**
 * Estabelecimento — classe de domínio (POO) com estado encapsulado.
 *
 * Converte um {@link EstablishmentDTO} cru em um objeto rico com lógica de
 * negócio (distância, badges, filtro por restrição), mantendo os campos
 * privados e expondo apenas getters/métodos.
 */
export class Establishment {
  private readonly _id: string;
  private readonly _name: string;
  private readonly _type: EstablishmentType;
  private readonly _description: string;
  private readonly _address: string;
  private readonly _location: GeoLocation;
  private readonly _phone: string;
  private readonly _dietaryOptions: DietaryOption[];
  private readonly _rating: number;
  private readonly _totalReviews: number;
  private readonly _imageUrl?: string;
  private readonly _menuItems: MenuItem[];

  constructor(data: EstablishmentDTO) {
    this._id = data.id;
    this._name = data.name;
    this._type = data.type;
    this._description = data.description;
    this._address = data.address;
    this._location = { latitude: data.latitude, longitude: data.longitude };
    this._phone = data.phone;
    this._dietaryOptions = [...data.dietaryOptions];
    this._rating = data.rating;
    this._totalReviews = data.totalReviews;
    this._imageUrl = data.imageUrl;
    this._menuItems = data.menuItems.map((item) => new MenuItem(item));
  }

  // --- Getters de leitura --------------------------------------------------

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get type(): EstablishmentType {
    return this._type;
  }

  get description(): string {
    return this._description;
  }

  get address(): string {
    return this._address;
  }

  get phone(): string {
    return this._phone;
  }

  get rating(): number {
    return this._rating;
  }

  get totalReviews(): number {
    return this._totalReviews;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
  }

  /** Cópia defensiva da localização. */
  get location(): GeoLocation {
    return { ...this._location };
  }

  /** Cópia defensiva das opções alimentares (ordenadas). */
  get dietaryOptions(): DietaryOption[] {
    return DIETARY_ORDER.filter((option) => this._dietaryOptions.includes(option));
  }

  /** Itens do cardápio (instâncias de {@link MenuItem}). */
  get menuItems(): MenuItem[] {
    return [...this._menuItems];
  }

  // --- Getters derivados ---------------------------------------------------

  /** Rótulo legível do tipo do estabelecimento (pt-BR). */
  get typeLabel(): string {
    const labels: Record<EstablishmentType, string> = {
      restaurant: 'Restaurante',
      bar: 'Bar',
      cafe: 'Café',
    };
    return labels[this._type];
  }

  /** Rótulos curtos das restrições (para badges). */
  get dietaryBadges(): string[] {
    return this.dietaryOptions.map((option) => DIETARY_META[option].label);
  }

  /** Rating formatado em pt-BR (ex.: "4,7"). */
  get formattedRating(): string {
    return formatRating(this._rating);
  }

  // --- Métodos de negócio --------------------------------------------------

  /** Indica se o estabelecimento oferece uma restrição específica. */
  hasDietaryOption(option: DietaryOption): boolean {
    return this._dietaryOptions.includes(option);
  }

  /** Indica se atende a TODAS as restrições informadas. */
  matchesAllDietary(options: DietaryOption[]): boolean {
    return options.every((option) => this.hasDietaryOption(option));
  }

  /**
   * Distância (km) até a localização do usuário via Haversine.
   * @param userLocation coordenada do usuário
   */
  distanceTo(userLocation: GeoLocation): number {
    return haversineDistance(this._location, userLocation);
  }

  /** Distância formatada até o usuário (ex.: "850 m", "2,3 km"). */
  formattedDistanceTo(userLocation: GeoLocation): string {
    return formatDistance(this.distanceTo(userLocation));
  }

  /** Busca textual simples por nome/endereço (case-insensitive). */
  matchesSearch(query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      this._name.toLowerCase().includes(q) ||
      this._address.toLowerCase().includes(q)
    );
  }
}
