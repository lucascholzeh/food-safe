import { DIETARY_META } from '@/constants/dietary';
import type { DietaryOption, MenuItemDTO } from '@/types/establishment.types';
import { formatPrice } from '@/utils/formatters';

/**
 * Item de cardápio com encapsulamento (POO).
 * Estado interno privado, exposto via getters de leitura.
 */
export class MenuItem {
  private readonly _id: string;
  private readonly _name: string;
  private readonly _description: string;
  private readonly _price: number;
  private readonly _dietaryOptions: DietaryOption[];
  private readonly _imageUrl?: string;

  constructor(data: MenuItemDTO) {
    this._id = data.id;
    this._name = data.name;
    this._description = data.description ?? '';
    this._price = data.price;
    this._dietaryOptions = [...data.dietaryOptions];
    this._imageUrl = data.imageUrl;
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get price(): number {
    return this._price;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
  }

  /** Cópia defensiva das opções alimentares. */
  get dietaryOptions(): DietaryOption[] {
    return [...this._dietaryOptions];
  }

  /** Preço formatado em BRL. */
  get formattedPrice(): string {
    return formatPrice(this._price);
  }

  /** Rótulos curtos das restrições deste item. */
  get dietaryLabels(): string[] {
    return this._dietaryOptions.map((option) => DIETARY_META[option].label);
  }

  /** Indica se o item atende a uma restrição específica. */
  hasDietaryOption(option: DietaryOption): boolean {
    return this._dietaryOptions.includes(option);
  }
}
