import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { StatusBarBlur } from '@/components/common/StatusBarBlur';
import { DietaryBadge } from '@/components/establishment/DietaryBadge';
import { RatingStars } from '@/components/establishment/RatingStars';
import { ReviewBottomSheet } from '@/components/establishment/ReviewBottomSheet';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';
import { useEstablishment } from '@/hooks/useEstablishments';
import { useFavoriteIds, useToggleFavorite } from '@/hooks/useFavorites';
import { useReviews } from '@/hooks/useReviews';
import { formatReviewCount } from '@/utils/formatters';
import { IntentService } from '@/utils/intents';

/** Deep link direto cai de volta na Lista ao voltar (regra de navegação). */
export const unstable_settings = {
  initialRouteName: '(tabs)',
};

const PLACEHOLDER = require('../../assets/icon.png');

export default function EstablishmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [reviewSheetOpen, setReviewSheetOpen] = useState(false);

  const { data: establishment, isLoading, isError, refetch } = useEstablishment(id);
  const { data: reviews } = useReviews(id);
  const { data: favoriteIds = [] } = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const isFavorite = favoriteIds.includes(id);

  if (isLoading) return <LoadingSpinner message="Carregando…" />;
  if (isError || !establishment) {
    return (
      <View className="flex-1">
        <ErrorState onRetry={() => refetch()} />
        <View className="absolute inset-x-0 px-lg" style={{ bottom: insets.bottom + 16 }}>
          <Button label="Voltar para a lista" variant="outline" onPress={() => router.replace('/(tabs)/list')} />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBarBlur tint="dark" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}>
        {/* Header com foto */}
        <View>
          <Image
            source={establishment.imageUrl ? { uri: establishment.imageUrl } : PLACEHOLDER}
            style={{ width: '100%', height: 240 }}
            contentFit="cover"
            transition={200}
          />
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/list'))}
            className="absolute h-10 w-10 items-center justify-center rounded-full bg-black/40"
            style={{ top: insets.top + 8, left: 16 }}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
          </Pressable>
          <Pressable
            onPress={() => toggleFavorite.mutate(id)}
            className="absolute h-10 w-10 items-center justify-center rounded-full bg-black/40"
            style={{ top: insets.top + 8, right: 16 }}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remover dos favoritos' : 'Favoritar'}
          >
            <MaterialCommunityIcons name={isFavorite ? 'heart' : 'heart-outline'} size={22} color="#fff" />
          </Pressable>
        </View>

        <View className="p-lg">
          <Text className="font-heading-bold text-2xl text-text-primary">{establishment.name}</Text>
          <Text className="font-sans text-sm text-text-secondary">{establishment.typeLabel}</Text>

          <View className="mt-sm flex-row items-center gap-sm">
            <RatingStars rating={establishment.rating} showValue />
            <Text className="font-sans text-sm text-text-secondary">
              · {formatReviewCount(establishment.totalReviews)}
            </Text>
          </View>

          <View className="mt-md flex-row flex-wrap gap-xs">
            {establishment.dietaryOptions.map((o) => (
              <DietaryBadge key={o} option={o} />
            ))}
          </View>

          {/* Sobre */}
          <Text className="mt-lg font-heading text-lg text-text-primary">Sobre</Text>
          <Text className="mt-xs font-sans text-base leading-6 text-text-secondary">
            {establishment.description}
          </Text>

          {/* Cardápio */}
          <Text className="mt-lg font-heading text-lg text-text-primary">Cardápio</Text>
          <View className="mt-sm gap-sm">
            {establishment.menuItems.map((item) => (
              <View key={item.id} className="flex-row justify-between rounded-md bg-surface p-md" style={{ elevation: 1 }}>
                <View className="flex-1 pr-sm">
                  <Text className="font-sans-semibold text-base text-text-primary">{item.name}</Text>
                  {item.description ? (
                    <Text className="font-sans text-xs text-text-secondary">{item.description}</Text>
                  ) : null}
                </View>
                <Text className="font-sans-semibold text-base text-primary">{item.formattedPrice}</Text>
              </View>
            ))}
          </View>

          {/* Localização */}
          <Text className="mt-lg font-heading text-lg text-text-primary">Localização</Text>
          <Text className="mt-xs font-sans text-base text-text-secondary">{establishment.address}</Text>

          {/* Avaliações */}
          <Text className="mt-lg font-heading text-lg text-text-primary">Avaliações</Text>
          <View className="mt-sm gap-md">
            {(reviews ?? []).map((review) => (
              <View key={review.id} className="rounded-md bg-surface p-md" style={{ elevation: 1 }}>
                <View className="flex-row items-center justify-between">
                  <Text className="font-sans-semibold text-sm text-text-primary">{review.userName}</Text>
                  <Text className="font-sans text-xs text-text-secondary">{review.formattedDate}</Text>
                </View>
                <View className="mt-xs">
                  <RatingStars rating={review.rating} size={13} />
                </View>
                {review.comment ? (
                  <Text className="mt-xs font-sans text-sm text-text-secondary">{review.comment}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Barra de ações fixa */}
      <View
        className="absolute inset-x-0 flex-row gap-sm border-t border-border bg-surface px-lg pt-md"
        style={{ bottom: 0, paddingBottom: insets.bottom + 12 }}
      >
        <View className="flex-1">
          <Button
            label="Como chegar"
            onPress={() =>
              IntentService.openMapsNavigation(
                establishment.location.latitude,
                establishment.location.longitude,
                establishment.name,
              )
            }
            leftIcon={<MaterialCommunityIcons name="directions" size={18} color={Theme.colors.white} />}
          />
        </View>
        <Pressable
          onPress={() => setReviewSheetOpen(true)}
          className="h-12 w-12 items-center justify-center rounded-md border-2 border-primary active:bg-primary/10"
          accessibilityRole="button"
          accessibilityLabel="Avaliar"
        >
          <MaterialCommunityIcons name="star-outline" size={20} color={Theme.colors.primary} />
        </Pressable>
        <Pressable
          onPress={() => IntentService.callPhone(establishment.phone)}
          className="h-12 w-12 items-center justify-center rounded-md border-2 border-primary active:bg-primary/10"
          accessibilityRole="button"
          accessibilityLabel="Ligar"
        >
          <MaterialCommunityIcons name="phone" size={20} color={Theme.colors.primary} />
        </Pressable>
        <Pressable
          onPress={() => IntentService.shareEstablishment(establishment)}
          className="h-12 w-12 items-center justify-center rounded-md border-2 border-primary active:bg-primary/10"
          accessibilityRole="button"
          accessibilityLabel="Compartilhar"
        >
          <MaterialCommunityIcons name="share-variant" size={20} color={Theme.colors.primary} />
        </Pressable>
      </View>

      <ReviewBottomSheet
        establishmentId={id}
        visible={reviewSheetOpen}
        onClose={() => setReviewSheetOpen(false)}
      />
    </View>
  );
}
