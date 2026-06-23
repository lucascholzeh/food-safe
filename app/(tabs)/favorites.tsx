import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EstablishmentCard } from '@/components/establishment/EstablishmentCard';
import { Theme } from '@/constants/theme';
import { useFavoriteIds, useToggleFavorite } from '@/hooks/useFavorites';
import {
  flattenEstablishments,
  useNearbyEstablishments,
} from '@/hooks/useEstablishments';
import { useLocation } from '@/hooks/useLocation';
import type { Establishment } from '@/models/Establishment';

/**
 * Aba Favoritos. Cruza os IDs favoritados (SQLite) com os estabelecimentos
 * carregados; numa app real haveria um endpoint dedicado /users/me/favorites.
 */
export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useLocation();

  const { data: favoriteIds = [], isLoading } = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const allQuery = useNearbyEstablishments(location, [], '');

  const favorites = useMemo(() => {
    const all = flattenEstablishments(allQuery.data?.pages);
    const set = new Set(favoriteIds);
    return all.filter((est) => set.has(est.id));
  }, [allQuery.data?.pages, favoriteIds]);

  const renderItem = useCallback(
    ({ item }: { item: Establishment }) => (
      <EstablishmentCard
        establishment={item}
        userLocation={location}
        isFavorite
        onPress={(id) => router.push(`/establishment/${id}`)}
        onToggleFavorite={(id) => toggleFavorite.mutate(id)}
      />
    ),
    [location, router, toggleFavorite],
  );

  if (isLoading || allQuery.isLoading) {
    return <LoadingSpinner message="Carregando favoritos…" />;
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Theme.spacing.md, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="Você ainda não favoritou nada"
            description="Explore o mapa e toque no coração para salvar seus lugares preferidos."
            actionLabel="Explorar mapa"
            onAction={() => router.push('/(tabs)')}
          />
        }
      />
    </View>
  );
}
