/**
 * Metadados das restrições alimentares: rótulos (pt-BR), cores e ícones.
 *
 * A cor NUNCA é o único sinal — sempre acompanhada de rótulo/ícone
 * (ver MASTER.md, regra `color-not-only`).
 */
import type { DietaryOption } from '@/types/establishment.types';

/** Nome de ícone do conjunto MaterialCommunityIcons (@expo/vector-icons). */
type MCIconName =
  | 'barley-off'
  | 'cup-off'
  | 'cow-off'
  | 'leaf';

export interface DietaryMeta {
  /** Rótulo curto para badges. */
  label: string;
  /** Rótulo completo para acessibilidade / telas de detalhe. */
  fullLabel: string;
  /** Cor da categoria (hex). */
  color: string;
  /** Ícone MaterialCommunityIcons. */
  icon: MCIconName;
}

export const DIETARY_META: Record<DietaryOption, DietaryMeta> = {
  gluten_free: {
    label: 'Sem glúten',
    fullLabel: 'Opções sem glúten',
    color: '#D97706',
    icon: 'barley-off',
  },
  lactose_free: {
    label: 'Sem lactose',
    fullLabel: 'Opções sem lactose',
    color: '#2563EB',
    icon: 'cup-off',
  },
  dairy_free: {
    label: 'Sem leite',
    fullLabel: 'Opções sem leite / derivados',
    color: '#7C3AED',
    icon: 'cow-off',
  },
  vegan: {
    label: 'Vegano',
    fullLabel: 'Opções veganas',
    color: '#2D9B6F',
    icon: 'leaf',
  },
};

/** Ordem canônica de exibição das opções. */
export const DIETARY_ORDER: DietaryOption[] = [
  'gluten_free',
  'lactose_free',
  'dairy_free',
  'vegan',
];

/**
 * Prioridade da restrição quando um local tem várias: o pin do mapa assume a
 * cor/ícone da primeira presente nesta lista (a mais crítica). Ao tocar, o
 * BottomSheet mostra todas. Mantém em sincronia mapa + legenda.
 */
export const DIETARY_PRIORITY: DietaryOption[] = [
  'gluten_free', // 1 — mais crítico (celíacos)
  'dairy_free', // 2 — sem leite
  'lactose_free', // 3 — sem lactose
  'vegan', // 4
];

/** Opções para chips de filtro (inclui "Todos"). */
export const DIETARY_FILTERS: Array<{ key: DietaryOption | 'all'; label: string }> = [
  { key: 'all', label: 'Todos' },
  ...DIETARY_ORDER.map((key) => ({ key, label: DIETARY_META[key].label })),
];
