/**
 * Chips horizontais de filtro por restrição alimentar.
 * Conectados ao filter.store (compartilhado entre Mapa e Lista).
 */
import { ScrollView, Text, Pressable } from 'react-native';
import { DIETARY_FILTERS } from '@/constants/dietary';
import { useFilterStore } from '@/store/filter.store';
import type { DietaryOption } from '@/types/establishment.types';

export function FilterChips() {
  const activeFilters = useFilterStore((s) => s.activeFilters);
  const toggleFilter = useFilterStore((s) => s.toggleFilter);
  const clearFilters = useFilterStore((s) => s.clearFilters);

  const isActive = (key: DietaryOption | 'all'): boolean =>
    key === 'all' ? activeFilters.length === 0 : activeFilters.includes(key);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-sm px-md py-sm"
    >
      {DIETARY_FILTERS.map(({ key, label }) => {
        const active = isActive(key);
        return (
          <Pressable
            key={key}
            onPress={() => (key === 'all' ? clearFilters() : toggleFilter(key))}
            className={`h-9 items-center justify-center rounded-full border px-md ${
              active ? 'border-primary bg-primary' : 'border-border bg-surface'
            }`}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text
              className={`font-sans-medium text-sm ${active ? 'text-white' : 'text-text-secondary'}`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
