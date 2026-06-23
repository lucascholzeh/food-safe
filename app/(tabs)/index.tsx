import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/common/ErrorState';
import { FilterChips } from '@/components/common/FilterChips';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { StatusBarBlur } from '@/components/common/StatusBarBlur';
import { EstablishmentSheet } from '@/components/map/EstablishmentSheet';
import { OsmMapView } from '@/components/map/OsmMapView';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Theme } from '@/constants/theme';
import {
  flattenEstablishments,
  useNearbyEstablishments,
} from '@/hooks/useEstablishments';
import { useLocation } from '@/hooks/useLocation';
import type { Establishment } from '@/models/Establishment';
import { useFilterStore } from '@/store/filter.store';

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useLocation();

  const activeFilters = useFilterStore((s) => s.activeFilters);
  const query = useNearbyEstablishments(location, activeFilters, '');

  const [selected, setSelected] = useState<Establishment | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const items = useMemo(
    () => flattenEstablishments(query.data?.pages),
    [query.data?.pages],
  );

  return (
    <View className="flex-1 bg-background">
      {query.isLoading ? (
        <LoadingSpinner message="Carregando mapa…" />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <OsmMapView
          establishments={items}
          userLocation={location}
          onSelect={setSelected}
        />
      )}

      {/* Botões flutuantes */}
      <View className="absolute right-md gap-sm" style={{ top: insets.top + 12 }}>
        <Pressable
          onPress={() => setFiltersOpen(true)}
          className="h-12 w-12 items-center justify-center rounded-full bg-surface active:opacity-90"
          style={{ elevation: 4 }}
          accessibilityRole="button"
          accessibilityLabel="Filtros"
        >
          <MaterialCommunityIcons name="tune-variant" size={22} color={Theme.colors.primary} />
        </Pressable>
      </View>

      {/* Modal de filtros */}
      <BottomSheetModal visible={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <Text className="mb-sm font-heading text-lg text-text-primary">Filtrar por restrição</Text>
        <FilterChips />
      </BottomSheetModal>

      {/* BottomSheet de resumo */}
      <EstablishmentSheet
        establishment={selected}
        userLocation={location}
        onClose={() => setSelected(null)}
        onSeeDetails={(id) => {
          setSelected(null);
          router.push(`/establishment/${id}`);
        }}
      />

      {/* Faixa desfocada atrás dos indicadores do celular */}
      <StatusBarBlur />
    </View>
  );
}
