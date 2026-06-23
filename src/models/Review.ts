import type { ReviewDTO } from '@/types/user.types';
import { formatRelativeDate } from '@/utils/formatters';

/**
 * Avaliação de um estabelecimento — classe de domínio (POO).
 */
export class Review {
  private readonly _id: string;
  private readonly _establishmentId: string;
  private readonly _userId: string;
  private readonly _userName: string;
  private readonly _userAvatarUrl?: string;
  private readonly _rating: number;
  private readonly _comment: string;
  private readonly _createdAt: string;

  constructor(data: ReviewDTO) {
    this._id = data.id;
    this._establishmentId = data.establishmentId;
    this._userId = data.userId;
    this._userName = data.userName;
    this._userAvatarUrl = data.userAvatarUrl;
    this._rating = data.rating;
    this._comment = data.comment ?? '';
    this._createdAt = data.createdAt;
  }

  get id(): string {
    return this._id;
  }

  get establishmentId(): string {
    return this._establishmentId;
  }

  get userId(): string {
    return this._userId;
  }

  get userName(): string {
    return this._userName;
  }

  get userAvatarUrl(): string | undefined {
    return this._userAvatarUrl;
  }

  get rating(): number {
    return this._rating;
  }

  get comment(): string {
    return this._comment;
  }

  /** Data de criação como tempo relativo ("há 3 dias"). */
  get formattedDate(): string {
    return formatRelativeDate(this._createdAt);
  }

  /** Iniciais do autor para fallback de avatar. */
  get authorInitials(): string {
    return this._userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }
}
