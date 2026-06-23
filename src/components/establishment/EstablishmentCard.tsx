/**
 * Card de estabelecimento para listas (Lista, Favoritos, Busca).
 * Memoizado para performance em FlatList (design system: `virtualize-lists`).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { DietaryBadgeRow } from '@/components/establishment/DietaryBadge';
import { RatingStars } from '@/components/establishment/RatingStars';
import { Theme } from '@/constants/theme';
import type { Establishment } from '@/models/Establishment';
import type { GeoLocation } from '@/types/establishment.types';

interface EstablishmentCardProps {
  establishment: Establishment;
  userLocation: GeoLocation;
  isFavorite?: boolean;
  onPress: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
}

const PLACEHOLDER = require('../../../assets/icon.png');

function EstablishmentCardComponent({
  establishment,
  userLocation,
  isFavorite = false,
  onPress,
  onToggleFavorite,
}: EstablishmentCardProps) {
  return (
    <Pressable
      onPress={() => onPress(establishment.id)}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
      className="mb-md flex-row overflow-hidden rounded-lg bg-surface active:opacity-90"
      style={{ elevation: 2, minHeight: 112 }}
      accessibilityRole="button"
      accessibilityLabel={`${establishment.name}, ${establishment.typeLabel}`}
    >
      <Image
        source={establishment.imageUrl ? { uri: establishment.imageUrl } : PLACEHOLDER}
        placeholder={PLACEHOLDER}
        style={{ width: 104, alignSelf: 'stretch' }}
        contentFit="cover"
        transition={200}
      />

      <View className="flex-1 p-md">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-sm">
            <Text className="font-heading text-base text-text-primary" numberOfLines={1}>
              {establishment.name}
            </Text>
            <Text className="font-sans text-xs text-text-secondary">
              {establishment.typeLabel}
            </Text>
          </View>

          {onToggleFavorite ? (
            <Pressable
              onPress={() => onToggleFavorite(establishment.id)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >
              <MaterialCommunityIcons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? Theme.colors.error : Theme.colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        <View className="mt-xs flex-row flex-wrap gap-xs">
          <DietaryBadgeRow options={establishment.dietaryOptions} />
        </View>

        <View className="mt-auto flex-row items-center justify-between pt-sm">
          <RatingStars rating={establishment.rating} size={14} showValue />
          <View className="flex-row items-center gap-xs">
            <MaterialCommunityIcons name="map-marker-outline" size={14} color={Theme.colors.textSecondary} />
            <Text className="font-sans text-xs text-text-secondary">
              {establishment.formattedDistanceTo(userLocation)}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export const EstablishmentCard = memo(EstablishmentCardComponent);
