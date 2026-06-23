/**
 * Store global de filtros de UI (Zustand) — restrições ativas + busca.
 * Compartilhado entre as abas Mapa e Lista.
 */
import { create } from 'zustand';
import type { DietaryOption } from '@/types/establishment.types';

interface FilterState {
  activeFilters: DietaryOption[];
  searchQuery: string;
  /** Alterna uma restrição no conjunto de filtros ativos. */
  toggleFilter: (option: DietaryOption) => void;
  /** Define a busca textual. */
  setSearchQuery: (query: string) => void;
  /** Limpa todos os filtros e a busca. */
  clearFilters: () => void;
  /** Substitui os filtros ativos (ex.: aplicar preferências do perfil). */
  setFilters: (options: DietaryOption[]) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  activeFilters: [],
  searchQuery: '',

  toggleFilter: (option) =>
    set((state) => ({
      activeFilters: state.activeFilters.includes(option)
        ? state.activeFilters.filter((o) => o !== option)
        : [...state.activeFilters, option],
    })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  clearFilters: () => set({ activeFilters: [], searchQuery: '' }),

  setFilters: (options) => set({ activeFilters: options }),
}));
