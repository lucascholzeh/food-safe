/**
 * Helpers puros de formatação (distância, preço, rating, datas).
 */
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Formata distância em km de forma amigável.
 * < 1 km → metros; caso contrário → km com 1 casa.
 */
export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${Math.round(km)} km`;
}

/** Formata um rating numérico com 1 casa decimal (pt-BR). */
export function formatRating(rating: number): string {
  if (!Number.isFinite(rating)) return '0,0';
  return rating.toFixed(1).replace('.', ',');
}

/** Formata um preço em reais (BRL). */
export function formatPrice(price: number): string {
  return price.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Formata uma data ISO como tempo relativo ("há 2 dias").
 * @param isoDate data em ISO 8601
 */
export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return formatDistanceToNow(date, { addSuffix: true, locale: ptBR });
}

/** Pluraliza um rótulo de contagem de avaliações. */
export function formatReviewCount(count: number): string {
  if (count === 0) return 'Sem avaliações';
  if (count === 1) return '1 avaliação';
  return `${count} avaliações`;
}
