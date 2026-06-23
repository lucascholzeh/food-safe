import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { FilterChips } from '@/components/common/FilterChips';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EstablishmentCard } from '@/components/establishment/EstablishmentCard';
import { Theme } from '@/constants/theme';
import { useFavoriteIds, useToggleFavorite } from '@/hooks/useFavorites';
import { useLocation } from '@/hooks/useLocation';
import {
  flattenEstablishments,
  useNearbyEstablishments,
} from '@/hooks/useEstablishments';
import type { Establishment } from '@/models/Establishment';
import { useFilterStore } from '@/store/filter.store';

export default function ListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useLocation();

  const activeFilters = useFilterStore((s) => s.activeFilters);
  const searchQuery = useFilterStore((s) => s.searchQuery);
  const setSearchQuery = useFilterStore((s) => s.setSearchQuery);

  const query = useNearbyEstablishments(location, activeFilters, searchQuery);
  const { data: favoriteIds = [] } = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();

  const items = useMemo(
    () => flattenEstablishments(query.data?.pages),
    [query.data?.pages],
  );

  const handlePress = useCallback(
    (id: string) => router.push(`/establishment/${id}`),
    [router],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => toggleFavorite.mutate(id),
    [toggleFavorite],
  );

  const renderItem = useCallback(
    ({ item }: { item: Establishment }) => (
      <EstablishmentCard
        establishment={item}
        userLocation={location}
        isFavorite={favoriteIds.includes(item.id)}
        onPress={handlePress}
        onToggleFavorite={handleToggleFavorite}
      />
    ),
    [location, favoriteIds, handlePress, handleToggleFavorite],
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Barra de busca */}
      <View className="px-md pt-sm">
        <View className="h-12 flex-row items-center gap-sm rounded-md border border-border bg-surface px-md">
          <MaterialCommunityIcons name="magnify" size={20} color={Theme.colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar por nome ou endereço"
            placeholderTextColor={Theme.colors.textSecondary}
            className="flex-1 font-sans text-base text-text-primary"
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Chips de filtro */}
      <FilterChips />

      {/* Lista */}
      {query.isLoading ? (
        <LoadingSpinner message="Buscando estabelecimentos…" />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: Theme.spacing.md, paddingBottom: insets.bottom + 24 }}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) {
              void query.fetchNextPage();
            }
          }}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching && !query.isFetchingNextPage}
              onRefresh={() => query.refetch()}
              tintColor={Theme.colors.primary}
              colors={[Theme.colors.primary]}
            />
          }
          ListFooterComponent={
            query.isFetchingNextPage ? <LoadingSpinner fullScreen={false} /> : null
          }
          ListEmptyComponent={
            <EmptyState
              icon="map-search-outline"
              title="Nenhum estabelecimento encontrado"
              description="Tente ajustar os filtros ou cadastre um novo local."
              actionLabel="Cadastrar estabelecimento"
              onAction={() => router.push('/establishment/register')}
            />
          }
        />
      )}
    </View>
  );
}
